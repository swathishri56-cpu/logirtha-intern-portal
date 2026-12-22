from django.db import models

class Student(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
    ]

    full_name = models.CharField(max_length=150)
    email = models.EmailField(unique=True)
    mobile = models.CharField(max_length=15)
    password = models.CharField(max_length=255)

    college = models.CharField(max_length=200, blank=True)
    department = models.CharField(max_length=200, blank=True)
    degree = models.CharField(max_length=100, blank=True)
    roll_number = models.CharField(max_length=30, blank=True)
    year_of_study = models.CharField(max_length=20, blank=True)
    semester = models.CharField(max_length=20, blank=True)

    domain = models.CharField(max_length=100, blank=True)
    mode = models.CharField(max_length=50, blank=True)
    duration_days = models.IntegerField(default=30)
    starting_date = models.DateField(null=True, blank=True)
    ending_date = models.DateField(null=True, blank=True)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.full_name} ({self.email})"