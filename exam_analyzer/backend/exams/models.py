from django.db import models
from django.conf import settings
from materials.models import CourseModel

class Exam(models.Model):
    title = models.CharField(max_length=200)
    course = models.ForeignKey(CourseModel, on_delete=models.CASCADE)
    faculty = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    date = models.DateField()
    total_marks = models.FloatField(default=100.0)

class RubricItem(models.Model):
    exam = models.ForeignKey(Exam, on_delete=models.CASCADE, related_name='rubrics')
    question_number = models.CharField(max_length=10)
    criteria = models.TextField()
    max_marks = models.FloatField()

class AnswerScript(models.Model):
    exam = models.ForeignKey(Exam, on_delete=models.CASCADE)
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='answer_scripts')
    file = models.FileField(upload_to='answer_scripts/')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    extracted_text = models.TextField(blank=True, help_text="Placeholder for OCR extracted text")

class SuggestedMark(models.Model):
    script = models.ForeignKey(AnswerScript, on_delete=models.CASCADE, related_name='marks')
    rubric_item = models.ForeignKey(RubricItem, on_delete=models.CASCADE)
    suggested_score = models.FloatField(default=0.0)
    final_score = models.FloatField(null=True, blank=True)
    feedback = models.TextField(blank=True)
