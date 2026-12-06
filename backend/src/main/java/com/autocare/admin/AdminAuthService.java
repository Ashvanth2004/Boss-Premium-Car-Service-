package com.autocare.admin;

import com.autocare.admin.dto.*;

public interface AdminAuthService {

    AdminAuthResponse login(AdminLoginRequest request);

    AdminAuthResponse refresh(RefreshTokenRequest request);

    void logout(String username, RefreshTokenRequest request);

    AdminProfileResponse getProfile(String username);

    void changePassword(String username, ChangePasswordRequest request);
}
