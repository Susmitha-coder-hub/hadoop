from rest_framework.permissions import BasePermission


class RolePermission(BasePermission):
    allowed_roles = []

    def has_permission(self, request, view):
        return bool(request.user and request.user.role in self.allowed_roles)


def role_permission(*roles):
    return type('DynamicRolePermission', (RolePermission,), {'allowed_roles': roles})


AdminManagerOnly = role_permission('Admin/Manager')
ManagerOrAdmin = AdminManagerOnly
StaffAndAbove = role_permission('Admin/Manager', 'Staff')
WarehouseTeam = StaffAndAbove


class SupplierOnly(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.role == 'Supplier' and
            request.user.supplier is not None
        )

CustomerOnly = role_permission('Customer')
