
from django.urls import path

from .views import (
    SignupView,
    SigninView,
    ProfileView,
    ForgotPasswordView,
    ResetPasswordView,
    DeactivateAccountView
)

from rest_framework_simplejwt.views import (
    TokenRefreshView,
    TokenBlacklistView
)


urlpatterns = [
    path('signup/', SignupView.as_view(), name='signup'),

    path('signin/', SigninView.as_view(), name='signin'),

    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    path('profile/', ProfileView.as_view(), name='profile'),

    path('deactivate-account/', DeactivateAccountView.as_view(), name='deactivate_account'),

    path('forgot-password/', ForgotPasswordView.as_view(), name='forgot_password'),

    path('reset-password/', ResetPasswordView.as_view(), name='reset_password'),

    path('logout/', TokenBlacklistView.as_view(), name='logout'),
]
