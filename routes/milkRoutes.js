
const express = require("express");
const router = express.Router();

const {
  createMilkRecord,
  getMilkRecords,
  getMilkRecordById,
  getDailySummary,
  getMonthlySummary
} = require("../controllers/milkController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

router.use(protect);

// Owner and Cow Worker
router.post(
  "/",
  authorize("FARM_OWNER", "COW_WORKER"),
  createMilkRecord
);

router.get(
  "/",
  authorize("FARM_OWNER", "COW_WORKER"),
  getMilkRecords
);

// Owner only summaries (must be before /:id)
router.get(
  "/summary/daily",
  authorize("FARM_OWNER"),
  getDailySummary
);

router.get(
  "/summary/monthly",
  authorize("FARM_OWNER"),
  getMonthlySummary
);

router.get(
  "/:id",
  authorize("FARM_OWNER", "COW_WORKER"),
  getMilkRecordById
);

module.exports = router;
