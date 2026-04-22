from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .models import CustomUser, Faculty, Student, LoginLog
from .serializers import CustomUserSerializer, FacultySerializer, StudentSerializer, LoginLogSerializer

class UserViewSet(viewsets.ModelViewSet):
    queryset = CustomUser.objects.all()
    serializer_class = CustomUserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Admin can see all, otherwise only see self
        user = self.request.user
        if user.role == 'ADMIN':
            return CustomUser.objects.all()
        return CustomUser.objects.filter(id=user.id)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    email = request.data.get("email")
    password = request.data.get("password")
    
    user = authenticate(request, username=email, password=password) # username maps to email in backend due to our model
    if user is not None:
        refresh = RefreshToken.for_user(user)
        
        # Log the activity
        LoginLog.objects.create(
            user=user,
            ip_address=request.META.get('REMOTE_ADDR'),
            success=True
        )
        
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': CustomUserSerializer(user).data
        })
    else:
        # We'd ideally need the user object to log a failed attempt, but if email is wrong we can't.
        # For demo purposes, we log failed attempts if user exists
        try:
            u = CustomUser.objects.get(email=email)
            LoginLog.objects.create(user=u, ip_address=request.META.get('REMOTE_ADDR'), success=False)
        except CustomUser.DoesNotExist:
            pass
            
        return Response({"error": "Invalid Credentials"}, status=status.HTTP_401_UNAUTHORIZED)
