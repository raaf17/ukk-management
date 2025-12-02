const authService = require('../services/authService');
const ApiResponse = require('../utils/responses');
const logger = require('../utils/logger');

class AuthController {
  async register(req, res) {
    try {
      const result = await authService.register(req.body);
      logger.info(`New user registered: ${req.body.email}`);
      return ApiResponse.success(res, result, 'Registration successful', 201);
    } catch (error) {
      logger.error('Registration error:', error);
      return ApiResponse.error(res, error.message, 400);
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      
      // Set refresh token as httpOnly cookie
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      logger.info(`User logged in: ${email}`);
      return ApiResponse.success(res, {
        accessToken: result.accessToken,
        user: result.user,
      }, 'Login successful');
    } catch (error) {
      logger.error('Login error:', error);
      return ApiResponse.error(res, 'Invalid credentials', 401);
    }
  }

  async refresh(req, res) {
    try {
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
      if (!refreshToken) {
        return ApiResponse.error(res, 'Refresh token required', 401);
      }

      const result = await authService.refreshAccessToken(refreshToken);
      return ApiResponse.success(res, result, 'Token refreshed');
    } catch (error) {
      logger.error('Token refresh error:', error);
      return ApiResponse.error(res, 'Invalid refresh token', 401);
    }
  }

  async logout(req, res) {
    try {
      const refreshToken = req.cookies.refreshToken;
      await authService.logout(req.user.id, refreshToken);
      
      res.clearCookie('refreshToken');
      return ApiResponse.success(res, null, 'Logout successful');
    } catch (error) {
      logger.error('Logout error:', error);
      return ApiResponse.error(res, error.message, 500);
    }
  }
}

module.exports = new AuthController();