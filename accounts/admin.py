
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


class CustomUserAdmin(UserAdmin):

    ordering = ('email',)

    list_display = (
        'email',
        'full_name',
        'phone',
        'is_staff',
        'is_active',
    )

    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Information', {
            'fields': ('full_name', 'phone', 'date_of_birth')
        }),
        ('Permissions', {
            'fields': (
                'is_active',
                'is_staff',
                'is_superuser',
                'groups',
                'user_permissions',
            )
        }),
        ('Important Dates', {'fields': ('last_login',)}),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': (
                'email',
                'full_name',
                'phone',
                'date_of_birth',
                'password1',
                'password2',
                'is_staff',
                'is_active',
            ),
        }),
    )

    search_fields = ('email', 'full_name')

admin.site.register(User, CustomUserAdmin)
