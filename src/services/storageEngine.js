import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';
import { formatISODate } from '../utils/dateUtils.js';

class StorageEngine {
  constructor() {
    this.filePath = config.paths.khataJson;
    this.seedPath = config.paths.seedJson;
    this.dataDir = config.paths.dataDir;
    this.isWriting = false;
    this.writeQueue = [];
    this.cache = null;
  }

  /**
   * Initializes data directory and khata.json from seed if it doesn't exist.
   */
  async init() {
    try {
      if (!fsSync.existsSync(this.dataDir)) {
        await fs.mkdir(this.dataDir, { recursive: true });
        logger.info(`Created data directory at ${this.dataDir}`);
      }

      const fileExists = fsSync.existsSync(this.filePath);
      if (!fileExists) {
        await this.resetToSeed();
      } else {
        // Read and validate existing file
        const raw = await fs.readFile(this.filePath, 'utf-8');
        try {
          this.cache = JSON.parse(raw);
          if (!this.cache.customers || !Array.isArray(this.cache.customers)) {
            throw new Error('Invalid schema in khata.json');
          }
          logger.info(`Storage loaded successfully with ${this.cache.customers.length} customer records.`);
        } catch (parseErr) {
          logger.warn('Corrupted khata.json detected. Re-initializing from seed.json');
          await this.resetToSeed();
        }
      }
    } catch (err) {
      logger.error('Failed to initialize storage engine', err);
      throw err;
    }
  }

  /**
   * Resets database from data/seed.json.
   */
  async resetToSeed() {
    try {
      if (!fsSync.existsSync(this.seedPath)) {
        throw new Error(`Seed file not found at ${this.seedPath}`);
      }
      const seedContent = await fs.readFile(this.seedPath, 'utf-8');
      const seedData = JSON.parse(seedContent);

      await this._atomicWrite(seedData);
      this.cache = seedData;
      logger.success(`Initialized khata.json with ${seedData.customers.length} seed customer records.`);
    } catch (err) {
      logger.error('Failed to reset storage from seed', err);
      throw err;
    }
  }

  /**
   * Performs atomic file write to prevent write tearing or race conditions.
   */
  async _atomicWrite(data) {
    const tempFile = `${this.filePath}.tmp.${Date.now()}`;
    const payload = JSON.stringify(data, null, 2);

    await fs.writeFile(tempFile, payload, 'utf-8');
    await fs.rename(tempFile, this.filePath);
    this.cache = data;
  }

  /**
   * Queued thread-safe save.
   */
  async _save(data) {
    return new Promise((resolve, reject) => {
      this.writeQueue.push({ data, resolve, reject });
      this._processQueue();
    });
  }

  async _processQueue() {
    if (this.isWriting || this.writeQueue.length === 0) return;
    this.isWriting = true;

    const { data, resolve, reject } = this.writeQueue.shift();
    try {
      await this._atomicWrite(data);
      resolve(data);
    } catch (err) {
      logger.error('Error writing to storage engine', err);
      reject(err);
    } finally {
      this.isWriting = false;
      if (this.writeQueue.length > 0) {
        setImmediate(() => this._processQueue());
      }
    }
  }

  async getAllData() {
    if (!this.cache) {
      await this.init();
    }
    return this.cache;
  }

  async getCustomers() {
    const data = await this.getAllData();
    return data.customers || [];
  }

  async getCustomerById(customerId) {
    const customers = await this.getCustomers();
    return customers.find(c => c.id === customerId) || null;
  }

  async findCustomerByName(nameQuery) {
    if (!nameQuery) return null;
    const cleanQuery = nameQuery.trim().toLowerCase();
    const customers = await this.getCustomers();

    // Exact match
    const exact = customers.find(c => c.name.toLowerCase() === cleanQuery);
    if (exact) return exact;

    // First name match
    const firstNameMatch = customers.find(c => {
      const parts = c.name.toLowerCase().split(/\s+/);
      return parts[0] === cleanQuery || cleanQuery.startsWith(parts[0]);
    });
    if (firstNameMatch) return firstNameMatch;

    // Substring match
    const substringMatch = customers.find(c => c.name.toLowerCase().includes(cleanQuery));
    return substringMatch || null;
  }

  async addCustomer(customerInput) {
    const data = await this.getAllData();
    const newId = `cust_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const newCustomer = {
      id: newId,
      name: customerInput.name.trim(),
      phone: customerInput.phone || '',
      preferredLanguage: customerInput.preferredLanguage || 'en',
      address: customerInput.address || '',
      totalBalance: Number(customerInput.totalBalance || 0),
      lastTransactionDate: formatISODate(),
      transactions: customerInput.transactions || []
    };

    data.customers.push(newCustomer);
    await this._save(data);
    return newCustomer;
  }

  async updateCustomer(customerId, updates) {
    const data = await this.getAllData();
    const idx = data.customers.findIndex(c => c.id === customerId);
    if (idx === -1) return null;

    data.customers[idx] = {
      ...data.customers[idx],
      ...updates
    };

    await this._save(data);
    return data.customers[idx];
  }

  /**
   * Adds transaction to existing customer or creates a new customer record.
   */
  async recordTransaction({ customerName, type, amount, items = [], dueDate = null, notes = '', preferredLanguage = 'en' }) {
    const numericAmount = Math.max(0, Math.round(Number(amount) || 0));
    let customer = await this.findCustomerByName(customerName);

    if (!customer) {
      // Auto-create customer
      customer = await this.addCustomer({
        name: customerName,
        phone: '',
        preferredLanguage,
        totalBalance: 0
      });
    }

    const txId = `tx_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const txDate = formatISODate();

    const transaction = {
      id: txId,
      type: type === 'paid' ? 'paid' : 'credit',
      amount: numericAmount,
      items: Array.isArray(items) ? items : [items].filter(Boolean),
      date: txDate,
      dueDate: type === 'credit' ? dueDate : null,
      status: type === 'paid' ? 'settled' : 'pending',
      notes: notes || ''
    };

    const data = await this.getAllData();
    const cIndex = data.customers.findIndex(c => c.id === customer.id);

    data.customers[cIndex].transactions = data.customers[cIndex].transactions || [];
    data.customers[cIndex].transactions.unshift(transaction);
    data.customers[cIndex].lastTransactionDate = txDate;

    // Recalculate balance: credit increases udhaar, paid decreases
    if (transaction.type === 'credit') {
      data.customers[cIndex].totalBalance += numericAmount;
    } else {
      data.customers[cIndex].totalBalance = Math.max(0, data.customers[cIndex].totalBalance - numericAmount);
    }

    await this._save(data);

    return {
      customer: data.customers[cIndex],
      transaction
    };
  }

  /**
   * Applies voice correction to a recent transaction.
   */
  async correctTransaction(transactionId, field, newValue) {
    const data = await this.getAllData();

    for (let c of data.customers) {
      const txIndex = c.transactions.findIndex(t => t.id === transactionId);
      if (txIndex !== -1) {
        const oldTx = c.transactions[txIndex];
        const oldAmount = oldTx.amount;

        if (field === 'amount') {
          const numVal = Math.max(0, Math.round(Number(newValue) || 0));
          oldTx.amount = numVal;

          // Recompute balance delta
          if (oldTx.type === 'credit') {
            c.totalBalance = Math.max(0, c.totalBalance - oldAmount + numVal);
          } else {
            c.totalBalance = Math.max(0, c.totalBalance + oldAmount - numVal);
          }
        } else if (field === 'customerName') {
          // If name is corrected, update customer name if single customer or reassign
          c.name = String(newValue).trim();
        } else if (field === 'items') {
          oldTx.items = Array.isArray(newValue) ? newValue : [String(newValue)];
        } else if (field === 'dueDate') {
          oldTx.dueDate = newValue;
        }

        await this._save(data);
        return { customer: c, transaction: oldTx };
      }
    }

    return null;
  }

  /**
   * Aggregates metrics for the day.
   */
  async getDailySummary(targetDate = formatISODate()) {
    const customers = await this.getCustomers();
    let totalCreditGiven = 0;
    let totalCashCollected = 0;
    const topDebtors = [];

    for (const cust of customers) {
      if (cust.totalBalance > 0) {
        topDebtors.push({
          id: cust.id,
          name: cust.name,
          phone: cust.phone,
          preferredLanguage: cust.preferredLanguage || 'en',
          balance: cust.totalBalance
        });
      }

      for (const tx of (cust.transactions || [])) {
        if (tx.date === targetDate) {
          if (tx.type === 'credit') {
            totalCreditGiven += tx.amount;
          } else if (tx.type === 'paid') {
            totalCashCollected += tx.amount;
          }
        }
      }
    }

    // Sort top debtors by highest balance
    topDebtors.sort((a, b) => b.balance - a.balance);

    return {
      date: targetDate,
      metrics: {
        totalCreditGiven,
        totalCashCollected,
        netUdhaarChange: totalCreditGiven - totalCashCollected,
        activeDebtorsCount: topDebtors.length
      },
      topDebtors: topDebtors.slice(0, 5)
    };
  }
}

export const storageEngine = new StorageEngine();
