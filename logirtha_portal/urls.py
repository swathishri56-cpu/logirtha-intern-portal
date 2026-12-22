from django.contrib import admin
from django.urls import path
from internship import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.home, name='home'),
    path('api/register', views.api_register, name='api_register'),
    path('api/login', views.api_login, name='api_login'),
    path('student-dashboard', views.student_dashboard, name='student_dashboard'),
    path('admin-dashboard', views.admin_dashboard, name='admin_dashboard'),
    path('admin-dashboard/update/<int:student_id>/', views.admin_update_status, name='admin_update_status'),
    path('logout/', views.logout_view, name='logout'),
]