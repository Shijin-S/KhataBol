import { Router } from 'express';
import { storageEngine } from '../services/storageEngine.js';
import { generateWhatsAppReminder } from '../services/reminderTemplates.js';

const router = Router();

/**
 * GET /api/reminder/:id
 * Generates WhatsApp reminder message and deep link for a customer.
 */
router.get('/:id', async (req, res) => {
  try {
    const customer = await storageEngine.getCustomerById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }

    const language = req.query.lang || customer.preferredLanguage || 'en';
    const shopName = req.query.shopName || 'KhataBol Kirana Store';

    const reminder = generateWhatsAppReminder({
      customer,
      language,
      shopName
    });

    res.json({
      success: true,
      data: reminder
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
