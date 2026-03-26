using BugTrackerApi.Data;
using BugTrackerApi.DTOs.Auth;
using BugTrackerApi.Helpers;
using BugTrackerApi.Models;
using BugTrackerApi.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BugTrackerApi.Services.Implementations
{
    public class AuthService : IAuthService
    {
        private readonly AppDbContext _context;
        private readonly JwtHelper _jwtHelper;

        public AuthService(AppDbContext context, JwtHelper jwtHelper)
        {
            _context = context;
            _jwtHelper = jwtHelper;
        }

        public async Task<(bool Success, string? Error, AuthResponseDto? Data)> RegisterAsync(RegisterDto dto)
        {
            var existingEmail = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (existingEmail != null)
                return (false, "Email already registered.", null);

            var existingUsername = await _context.Users
                .FirstOrDefaultAsync(u => u.Username == dto.Username);

            if (existingUsername != null)
                return (false, "Username already taken.", null);

            var allowedRoles = new[] { "Admin", "Developer", "Reporter" };
            if (!allowedRoles.Contains(dto.Role))
                return (false, "Invalid role.", null);

            var user = new User
            {
                Username = dto.Username,
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = dto.Role
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var token = _jwtHelper.GenerateToken(user);

            return (true, null, new AuthResponseDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role,
                Token = token
            });
        }

        public async Task<(bool Success, string? Error, AuthResponseDto? Data)> LoginAsync(LoginDto dto)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (user == null)
                return (false, "Invalid email or password.", null);

            var isPasswordValid = BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash);

            if (!isPasswordValid)
                return (false, "Invalid email or password.", null);

            var token = _jwtHelper.GenerateToken(user);

            return (true, null, new AuthResponseDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role,
                Token = token
            });
        }

        public async Task<AuthResponseDto?> GetCurrentUserAsync(int userId)
        {
            var user = await _context.Users.FindAsync(userId);

            if (user == null)
                return null;

            return new AuthResponseDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role,
                Token = string.Empty
            };
        }
    }
}