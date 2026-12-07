from rest_framework import generics
from .serializers import RegisterSerializer
from rest_framework import permissions
from rest_framework.response import Response

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


    
class ProfileView(generics.GenericAPIView):
    permission_classes =[permissions.IsAuthenticated]

    def get(self,request):
        return Response({
            "id":request.user.id,
            "username":request.user.username,
            "email":request.user.email,

        })