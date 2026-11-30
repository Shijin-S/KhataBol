import { storageEngine } from '../src/services/storageEngine.js';
import { aiOrchestrator } from '../src/services/aiOrchestrator.js';
import { generateWhatsAppReminder } from '../src/services/reminderTemplates.js';

async function testBackend() {
  console.log('--- 1. Testing Storage Engine & Seed Initialization ---');
  await storageEngine.init();
  const customers = await storageEngine.getCustomers();
  console.log(`Loaded ${customers.length} customers.`);
  if (customers.length !== 5) throw new Error('Expected 5 seed customers');

  console.log('\n--- 2. Testing AI Orchestrator Mode ---');
  console.log(`Current mode: ${aiOrchestrator.getMode()}`);

  console.log('\n--- 3. Testing Local Parser Engine (Credit) ---');
  const phrase1 = 'Ramesh took 2 kg sugar and 1 liter oil on credit, 430 rupees total, due Friday';
  const res1 = await aiOrchestrator.parseTranscript(phrase1, 'en');
  if (res1.data.customerName !== 'Ramesh' || res1.data.amount !== 430 || res1.data.type !== 'credit') {
    throw new Error('Failed to parse credit phrase');
  }

  console.log('\n--- 4. Testing Local Parser Engine (Payment) ---');
  const phrase2 = 'Suresh paid 500 cash';
  const res2 = await aiOrchestrator.parseTranscript(phrase2, 'en');
  if (res2.data.amount !== 500 || res2.data.type !== 'paid') {
    throw new Error('Failed to parse payment phrase');
  }

  console.log('\n--- 5. Testing Voice Correction ---');
  const corrPhrase = 'No, 340 not 430';
  const corrRes = await aiOrchestrator.processCorrection(corrPhrase, res1.data);
  if (corrRes.appliedCorrection.newValue !== 340) {
    throw new Error('Failed to apply numerical correction');
  }

  console.log('\n--- 6. Testing Daily Summary ---');
  const summary = await storageEngine.getDailySummary();
  if (!summary || !summary.metrics) {
    throw new Error('Failed to retrieve summary metrics');
  }

  console.log('\n--- 7. Testing WhatsApp Recovery Reminder Generation ---');
  const reminder = generateWhatsAppReminder({ customer: customers[0], language: 'hi' });
  if (!reminder.whatsappUrl.startsWith('https://wa.me/')) {
    throw new Error('Invalid WhatsApp URL');
  }

  console.log('\n=== ALL TESTS PASSED! ===');
}

testBackend().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
