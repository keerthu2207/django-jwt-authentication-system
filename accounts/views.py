from django.shortcuts import render
from .models import User
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.core.mail import send_mail
from django.utils.http import urlsafe_base64_decode
from django.utils.encoding import force_str
from drf_spectacular.utils import extend_schema
from .serializers import (
    SignupSerializer,
    SigninSerializer,
    ForgotPasswordSerializer,
    ResetPasswordSerializer,
    ProfileSerializer
)
from drf_spectacular.utils import extend_schema, OpenApiExample

class SignupView(generics.CreateAPIView):

    serializer_class = SignupSerializer
    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(data=request.data)

        if serializer.is_valid():
            serializer.save()

            return Response(
                {
                    "message": "User registered successfully!"
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class SigninView(APIView):
    @extend_schema(
        request=SigninSerializer,
        responses={200: dict, 400: dict}
    )

    def post(self, request):

        serializer = SigninSerializer(data=request.data)

        if serializer.is_valid():

            user = serializer.validated_data['user']

            refresh = RefreshToken.for_user(user)

            return Response(
                {
                    "message": "Login successful!",
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                    "user": {
                        "id": user.id,
                        "full_name": user.full_name,
                        "email": user.email
                    }
                },
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        responses=ProfileSerializer,
        examples=[
            OpenApiExample(
                'Successful Profile Response',
                value={
                    "id": 1,
                    "full_name": "Aarav Sharma",
                    "email": "aarav@example.com",
                    "phone": "9876543210"
                },
                response_only=True,
                status_codes=['200']
            )
        ]
    )
    def get(self, request):
        user = request.user

        return Response({
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "phone": user.phone
        })


class ForgotPasswordView(APIView):

    authentication_classes = []
    permission_classes = []

    @extend_schema(
        request=ForgotPasswordSerializer,
        responses={200: dict, 400: dict})

    def post(self, request):

        serializer = ForgotPasswordSerializer(data=request.data)

        if serializer.is_valid():

            email = serializer.validated_data['email']

            user = User.objects.get(email__iexact=email)

            uid = urlsafe_base64_encode(force_bytes(user.pk))

            token = default_token_generator.make_token(user)

            reset_link = (
                f"http://localhost:3000/reset-password/{uid}/{token}/"
            )

            send_mail(
                subject="Password Reset Request",
                message=f"Click the link below to reset your password:\n\n{reset_link}",
                from_email=None,
                recipient_list=[user.email],
                fail_silently=False
            )

            return Response(
                {"message": "Password reset email sent successfully!"},
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class ResetPasswordView(APIView):
    authentication_classes = []
    permission_classes = []

    @extend_schema(
        request=ResetPasswordSerializer,
        responses={200: dict, 400: dict}
    )

    def post(self, request):

        uid = request.data.get('uid')
        token = request.data.get('token')

        serializer = ResetPasswordSerializer(data=request.data)

        if serializer.is_valid():

            try:
                user_id = force_str(urlsafe_base64_decode(uid))
                user = User.objects.get(pk=user_id)

            except (TypeError, ValueError, OverflowError, User.DoesNotExist):
                return Response(
                    {"error": "Invalid password reset link."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if not default_token_generator.check_token(user, token):
                return Response(
                    {"error": "Invalid or expired reset token."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            new_password = serializer.validated_data['new_password']

            user.set_password(new_password)
            user.save()

            return Response(
                {"message": "Password reset successfully!"},
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
