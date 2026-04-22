// services/ocrService.js
// Placeholder for PaddleOCR / EasyOCR
exports.processImage = async (imagePath) => {
  return "Extracted text from answer sheet: This is a placeholder extraction from the image.";
};

exports.extractRubric = async (masterAnswerPath) => {
  return {
    q1: { maxMarks: 10, keywords: ["AI", "Machine Learning"] },
    q2: { maxMarks: 5, keywords: ["React", "State"] }
  };
};
