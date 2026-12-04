
from rest_framework import serializers
from .models import User


# SIGNUP SERIALIZER
class SignupSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = [
            'full_name',
            'email',
            'phone',
            'date_of_birth',
            'gender',
            'address',
            'city',
            'password'
        ]

    def create(self, validated_data):
        password = validated_data.pop('password')

        user = User.objects.create_user(
            email=validated_data.pop('email'),
            password=password,
            **validated_data
        )

        return user


# PROFILE SERIALIZER
class ProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'email',
            'phone',
            'date_of_birth',
            'gender',
            'address',
            'city'
        ]

        read_only_fields = ['id']


# SIGNIN SERIALIZER
class SigninSerializer(serializers.Serializer):

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    def validate(self, data):

        email = data.get('email')
        password = data.get('password')

        try:
            user = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            raise serializers.ValidationError(
                "Invalid email or password."
            )

        if not user.check_password(password):
            raise serializers.ValidationError(
                "Invalid email or password."
            )

        if user.is_deleted:
            raise serializers.ValidationError(
                "This account has been deactivated."
            )

        if not user.is_active:
            raise serializers.ValidationError(
                "This account is inactive."
            )

        data['user'] = user
        return data


# FORGOT PASSWORD SERIALIZER
class ForgotPasswordSerializer(serializers.Serializer):

    email = serializers.EmailField()

    def validate_email(self, value):

        if not User.objects.filter(
            email__iexact=value,
            is_active=True,
            is_deleted=False
        ).exists():

            raise serializers.ValidationError(
                "No active account found with this email address."
            )

        return value


# RESET PASSWORD SERIALIZER
class ResetPasswordSerializer(serializers.Serializer):

    new_password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    confirm_password = serializers.CharField(
        write_only=True
    )

    def validate(self, data):

        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError(
                "Passwords do not match."
            )

        return data
