import { Router } from 'express';
import { storageEngine } from '../services/storageEngine.js';
import { formatISODate } from '../utils/dateUtils.js';

const router = Router();

function buildMultiLingualSpeechSummary(metrics, topDebtors) {
  const credit = metrics.totalCreditGiven.toLocaleString('en-IN');
  const cash = metrics.totalCashCollected.toLocaleString('en-IN');
  const topDebtor = topDebtors.length > 0 ? topDebtors[0] : null;

  const topDebtorEn = topDebtor
    ? ` ${topDebtor.name} has the highest pending balance of ${topDebtor.balance.toLocaleString('en-IN')} rupees.`
    : '';
  const topDebtorHi = topDebtor
    ? ` ${topDebtor.name} का सबसे अधिक ₹${topDebtor.balance.toLocaleString('en-IN')} उधार बाकी है।`
    : '';
  const topDebtorTa = topDebtor
    ? ` ${topDebtor.name} அதிகபட்சமாக ₹${topDebtor.balance.toLocaleString('en-IN')} பாக்கி வைத்துள்ளார்.`
    : '';
  const topDebtorMl = topDebtor
    ? ` ${topDebtor.name}-ന് ₹${topDebtor.balance.toLocaleString('en-IN')} കുടിശ്ശികയുണ്ട്.`
    : '';

  return {
    en: `Today you gave ${credit} rupees on credit and collected ${cash} rupees in cash.${topDebtorEn}`,
    hi: `आज आपने ₹${credit} का उधार दिया और ₹${cash} नकद वसूल किए।${topDebtorHi}`,
    ta: `இன்று நீங்கள் ₹${credit} கடன் கொடுத்து, ₹${cash} ரொக்கம் வசூலித்தீர்கள்.${topDebtorTa}`,
    ml: `ഇന്ന് നിങ്ങൾ ₹${credit} കടം നൽകുകയും ₹${cash} പണമായി വാങ്ങുകയും ചെയ്തു.${topDebtorMl}`
  };
}

/**
 * GET /api/summary
 * Provides daily metrics and speech read-out scripts in EN/HI/TA/ML.
 */
router.get('/', async (req, res) => {
  try {
    const targetDate = req.query.date || formatISODate();
    const summaryData = await storageEngine.getDailySummary(targetDate);
    const speechSummary = buildMultiLingualSpeechSummary(summaryData.metrics, summaryData.topDebtors);

    res.json({
      success: true,
      date: summaryData.date,
      metrics: summaryData.metrics,
      topDebtors: summaryData.topDebtors,
      speechSummary
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
