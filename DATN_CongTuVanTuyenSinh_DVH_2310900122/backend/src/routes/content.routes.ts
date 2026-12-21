import { Router } from 'express';
import { getNewsArticles, getNewsDetail, getFaqs } from '../controllers/contentController';
import { getPublicDocuments } from '../controllers/adminController';

const router = Router();

router.get('/news', getNewsArticles);
router.get('/news/:slug', getNewsDetail);
router.get('/faqs', getFaqs);
router.get('/documents/public', getPublicDocuments);

export default router;
