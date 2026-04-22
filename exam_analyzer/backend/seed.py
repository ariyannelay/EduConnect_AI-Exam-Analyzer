import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from django.contrib.auth import get_user_model
from users.models import Faculty, Student

User = get_user_model()

def seed_users():
    # Admin / Faculty
    if not User.objects.filter(email='admin@exam.edu').exists():
        faculty_user = User.objects.create_superuser(
            username='admin@exam.edu',
            email='admin@exam.edu',
            password='password123',
            first_name='Dr. Admin',
            last_name='Professor',
            role='FACULTY'
        )
        Faculty.objects.create(user=faculty_user, department='Computer Science')
        print("Created Faculty: admin@exam.edu with password123")
    else:
        print("Faculty admin@exam.edu already exists")

    # Student
    if not User.objects.filter(email='student2023@exam.edu').exists():
        student_user = User.objects.create_user(
            username='student2023@exam.edu',
            email='student2023@exam.edu',
            password='password123',
            first_name='John',
            last_name='Doe',
            role='STUDENT'
        )
        Student.objects.create(user=student_user, student_id='2023-CS-101', department='Computer Science', current_cgpa=3.82)
        print("Created Student: student2023@exam.edu with password123")
    else:
        print("Student student2023@exam.edu already exists")

if __name__ == '__main__':
    seed_users()
    print("Seed complete.")
