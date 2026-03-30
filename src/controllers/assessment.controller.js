import {
  createAssessmentService,
  getAssessmentsService,
  getAssessmentByIdService,
  updateAssessmentService,
  deleteAssessmentService,
  submitAssessmentService,
  getAssessmentResultsService
} from '../services/assessment.service.js';

export const createAssessment = async (req, res, next) => {
  try {
    const { title, type, totalMarks } = req.body;
    const { courseId } = req.params;
    const assessment = await createAssessmentService({
      tenantId: req.user.tenantId,
      courseId,
      userId: req.user.id,
      roles: req.user.roles,
      title,
      type,
      totalMarks
    });
    res.status(201).json({ success: true, message: 'Assessment created', assessment });
  } catch (error) {
    next(error);
  }
};

export const getAssessments = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const assessments = await getAssessmentsService({
      tenantId: req.user.tenantId,
      courseId
    });
    res.status(200).json({ success: true, assessments });
  } catch (error) {
    next(error);
  }
};

export const getAssessmentById = async (req, res, next) => {
  try {
    const assessment = await getAssessmentByIdService({
      id: req.params.id,
      tenantId: req.user.tenantId
    });
    res.status(200).json({ success: true, assessment });
  } catch (error) {
    next(error);
  }
};

export const updateAssessment = async (req, res, next) => {
  try {
    const assessment = await updateAssessmentService({
      id: req.params.id,
      tenantId: req.user.tenantId,
      userId: req.user.id,
      roles: req.user.roles,
      data: req.body
    });
    res.status(200).json({ success: true, message: 'Assessment updated', assessment });
  } catch (error) {
    next(error);
  }
};

export const deleteAssessment = async (req, res, next) => {
  try {
    await deleteAssessmentService({
      id: req.params.id,
      tenantId: req.user.tenantId,
      userId: req.user.id,
      roles: req.user.roles
    });
    res.status(200).json({ success: true, message: 'Assessment deleted' });
  } catch (error) {
    next(error);
  }
};

export const submitAssessment = async (req, res, next) => {
  try {
    const { assessmentId } = req.params;
    const { score } = req.body;
    const result = await submitAssessmentService({
      assessmentId,
      tenantId: req.user.tenantId,
      userId: req.user.id,
      score
    });
    res.status(201).json({ success: true, message: 'Assessment submitted', result });
  } catch (error) {
    next(error);
  }
};

export const getAssessmentResults = async (req, res, next) => {
  try {
    const results = await getAssessmentResultsService({
      assessmentId: req.params.assessmentId,
      tenantId: req.user.tenantId
    });
    res.status(200).json({ success: true, results });
  } catch (error) {
    next(error);
  }
};
