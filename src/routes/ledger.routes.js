import { Router } from 'express';
import { storageEngine } from '../services/storageEngine.js';
import { logger } from '../utils/logger.js';

const router = Router();

/**
 * GET /api/ledger
 * Fetches all customer ledger entries and summaries.
 */
router.get('/', async (req, res) => {
  try {
    const customers = await storageEngine.getCustomers();
    const totalOutstanding = customers.reduce((acc, c) => acc + (c.totalBalance || 0), 0);

    res.json({
      success: true,
      count: customers.length,
      totalOutstanding,
      customers
    });
  } catch (err) {
    logger.error('Error fetching ledger', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/ledger/customer/:id
 * Fetches single customer with transaction history.
 */
router.get('/customer/:id', async (req, res) => {
  try {
    const customer = await storageEngine.getCustomerById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }
    res.json({ success: true, customer });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/ledger
 * Directly commits a new transaction.
 */
router.post('/', async (req, res) => {
  try {
    const { customerName, type, amount, items, dueDate, notes, preferredLanguage } = req.body;

    if (!customerName || !amount) {
      return res.status(400).json({
        success: false,
        error: 'customerName and amount are required fields.'
      });
    }

    const result = await storageEngine.recordTransaction({
      customerName,
      type: type || 'credit',
      amount: Number(amount),
      items: items || [],
      dueDate: dueDate || null,
      notes: notes || '',
      preferredLanguage: preferredLanguage || 'en'
    });

    res.status(201).json({
      success: true,
      message: 'Transaction recorded successfully',
      data: result
    });
  } catch (err) {
    logger.error('Error saving transaction', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/ledger/reset
 * Resets database back to seed data.
 */
router.post('/reset', async (req, res) => {
  try {
    await storageEngine.resetToSeed();
    const customers = await storageEngine.getCustomers();
    res.json({
      success: true,
      message: 'Ledger successfully re-initialized to seed records.',
      count: customers.length
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
