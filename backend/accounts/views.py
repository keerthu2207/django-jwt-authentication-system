
from django.shortcuts import render
from .models import User

from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail

from drf_spectacular.utils import extend_schema, OpenApiExample

from .serializers import (
    SignupSerializer,
    SigninSerializer,
    ForgotPasswordSerializer,
    ResetPasswordSerializer,
    ProfileSerializer
)


# SIGNUP
class SignupView(generics.CreateAPIView):

    serializer_class = SignupSerializer

    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(data=request.data)

        if serializer.is_valid():
            serializer.save()

            return Response(
                {"message": "User registered successfully!"},
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# SIGNIN
class SigninView(APIView):

    authentication_classes = []
    permission_classes = []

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
                        "email": user.email,
                        "phone": user.phone,
                        "date_of_birth": user.date_of_birth,
                        "gender": user.gender,
                        "address": user.address,
                        "city": user.city
                    }
                },
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# PROFILE - GET AND UPDATE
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
                    "phone": "9876543210",
                    "date_of_birth": "2004-06-15",
                    "gender": "Male",
                    "address": "12, Main Road",
                    "city": "Chennai"
                },
                response_only=True,
                status_codes=['200']
            )
        ]
    )
    def get(self, request):

        serializer = ProfileSerializer(request.user)

        return Response(serializer.data, status=status.HTTP_200_OK)

    @extend_schema(
        request=ProfileSerializer,
        responses={200: ProfileSerializer, 400: dict}
    )
    def patch(self, request):

        serializer = ProfileSerializer(
            request.user,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                {
                    "message": "Profile updated successfully!",
                    "user": serializer.data
                },
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# DEACTIVATE ACCOUNT - SOFT DELETE
class DeactivateAccountView(APIView):

    permission_classes = [IsAuthenticated]

    @extend_schema(
        request=dict,
        responses={200: dict, 400: dict}
    )
    def post(self, request):

        user = request.user

        if user.is_deleted:
            return Response(
                {"error": "This account is already deactivated."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Optionally blacklist the user's refresh token
        refresh_token = request.data.get('refresh')

        if refresh_token:

            try:
                token = RefreshToken(refresh_token)

                # Ensure the refresh token belongs to this user
                if str(token['user_id']) != str(user.id):
                    return Response(
                        {"error": "Invalid refresh token."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                token.blacklist()

            except (TokenError, KeyError, TypeError):
                return Response(
                    {"error": "Invalid or expired refresh token."},
                    status=status.HTTP_400_BAD_REQUEST
                )

        # Soft delete: retain the database record
        user.is_active = False
        user.is_deleted = True
        user.save(update_fields=['is_active', 'is_deleted'])

        return Response(
            {
                "message": "Your account has been deactivated successfully."
            },
            status=status.HTTP_200_OK
        )


# FORGOT PASSWORD
class ForgotPasswordView(APIView):

    authentication_classes = []
    permission_classes = []

    @extend_schema(
        request=ForgotPasswordSerializer,
        responses={200: dict, 400: dict}
    )
    def post(self, request):

        serializer = ForgotPasswordSerializer(data=request.data)

        if serializer.is_valid():

            email = serializer.validated_data['email']

            user = User.objects.get(
                email__iexact=email,
                is_active=True,
                is_deleted=False
            )

            uid = urlsafe_base64_encode(force_bytes(user.pk))

            token = default_token_generator.make_token(user)

            reset_link = (
                f"http://localhost:3000/reset-password/{uid}/{token}/"
            )

            send_mail(
                subject="Password Reset Request",
                message=(
                    "Click the link below to reset your password:\n\n"
                    f"{reset_link}"
                ),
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


# RESET PASSWORD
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

                user = User.objects.get(
                    pk=user_id,
                    is_active=True,
                    is_deleted=False
                )

            except (
                TypeError,
                ValueError,
                OverflowError,
                User.DoesNotExist
            ):
                return Response(
                    {"error": "Invalid password reset link or inactive account."},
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
