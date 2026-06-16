from datetime import datetime, timedelta, timezone

import jwt
from django.conf import settings
from rest_framework import authentication, exceptions

from .models import WarehouseUser


ACCESS_MAX_AGE_SECONDS = 60 * 60 * 8
REFRESH_MAX_AGE_SECONDS = 60 * 60 * 24 * 7
JWT_ALGORITHM = 'HS256'


def make_token(user, token_type='access'):
    max_age = ACCESS_MAX_AGE_SECONDS if token_type == 'access' else REFRESH_MAX_AGE_SECONDS
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {
            'user_id': user.id,
            'email': user.email,
            'role': user.role,
            'type': token_type,
            'iat': now,
            'exp': now + timedelta(seconds=max_age),
        },
        settings.SECRET_KEY,
        algorithm=JWT_ALGORITHM,
    )


def load_token(token, expected_type='access'):
    payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[JWT_ALGORITHM])
    if payload.get('type') != expected_type:
        raise jwt.InvalidTokenError('Wrong token type')
    return payload


class WareIQTokenAuthentication(authentication.BaseAuthentication):
    keyword = 'Bearer'

    def authenticate(self, request):
        header = authentication.get_authorization_header(request).decode('utf-8')
        if not header:
            return None

        parts = header.split()
        if len(parts) != 2 or parts[0] != self.keyword:
            raise exceptions.AuthenticationFailed('Use Authorization: Bearer <token>.')

        try:
            payload = load_token(parts[1])
            user = WarehouseUser.objects.get(id=payload['user_id'], email=payload['email'])
        except (jwt.InvalidTokenError, WarehouseUser.DoesNotExist, KeyError):
            raise exceptions.AuthenticationFailed('Invalid or expired token.')

        return user, payload
