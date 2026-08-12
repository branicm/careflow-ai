const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/summary', (req, res) => {
  const agencyId = req.user.agencyId;

  const activeClients = db
    .prepare("SELECT COUNT(*) c FROM clients WHERE agency_id = ? AND status = 'active'")
    .get(agencyId).c;

  const activeCaregivers = db
    .prepare("SELECT COUNT(*) c FROM caregivers WHERE agency_id = ? AND status = 'active'")
    .get(agencyId).c;

  const shiftsToday = db
    .prepare(
      `SELECT COUNT(*) c FROM shifts WHERE agency_id = ? AND date(scheduled_start) = date('now')`
    )
    .get(agencyId).c;

  const openInvoices = db
    .prepare(
      "SELECT COALESCE(SUM(amount),0) total FROM invoices WHERE agency_id = ? AND status IN ('sent','overdue')"
    )
    .get(agencyId).total;

  res.json({
    activeClients,
    activeCaregivers,
    shiftsToday,
    openInvoicesTotal: openInvoices,
  });
});

module.exports = router;
