import { Router } from 'express';
import {
  getFaculties,
  getFacultyBySlug,
  getPrograms,
  getProgramBySlug,
  getAdmissionMethods,
  getAdmissionYears,
  getScholarships
} from '../controllers/admissionController';

const router = Router();

router.get('/faculties', getFaculties);
router.get('/faculties/:slug', getFacultyBySlug);
router.get('/programs', getPrograms);
router.get('/programs/:slug', getProgramBySlug);

router.get('/admissions/years', getAdmissionYears);
router.get('/admissions/methods', getAdmissionMethods);
router.get('/admissions/scholarships', getScholarships);

export default router;
