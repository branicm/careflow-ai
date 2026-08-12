const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/summary', async (req, res, next) => {
  try {
    const agencyId = req.user.agencyId;

    const [clientsRes, caregiversRes, shiftsRes, invoicesRes] = await Promise.all([
      pool.query("SELECT COUNT(*) c FROM clients WHERE agency_id = $1 AND status = 'active'", [agencyId]),
      pool.query("SELECT COUNT(*) c FROM caregivers WHERE agency_id = $1 AND status = 'active'", [agencyId]),
      pool.query(
        `SELECT COUNT(*) c FROM shifts WHERE agency_id = $1 AND scheduled_start::date = CURRENT_DATE`,
        [agencyId]
      ),
      pool.query(
        "SELECT COALESCE(SUM(amount),0) total FROM invoices WHERE agency_id = $1 AND status IN ('sent','overdue')",
        [agencyId]
      ),
    ]);

    res.json({
      activeClients: Number(clientsRes.rows[0].c),
      activeCaregivers: Number(caregiversRes.rows[0].c),
      shiftsToday: Number(shiftsRes.rows[0].c),
      openInvoicesTotal: Number(invoicesRes.rows[0].total),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
