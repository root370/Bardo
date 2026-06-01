import express from 'express';
import {
  getAllSites,
  getSiteById,
  createSite,
  updateSite,
  deleteSite
} from '../controllers/siteController.js';

const router = express.Router();

router.route('/')
  .get(getAllSites)
  .post(createSite);

router.route('/:id')
  .get(getSiteById)
  .put(updateSite)
  .delete(deleteSite);

export default router;
