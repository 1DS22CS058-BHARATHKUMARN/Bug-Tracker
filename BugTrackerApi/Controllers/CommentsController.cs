using BugTrackerApi.DTOs.Comments;
using BugTrackerApi.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BugTrackerApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CommentsController : ControllerBase
    {
        private readonly ICommentService _commentService;

        public CommentsController(ICommentService commentService)
        {
            _commentService = commentService;
        }

        private int GetUserId() => int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        private string GetRole() => User.FindFirst(ClaimTypes.Role)!.Value;

        [HttpGet("{bugId}")]
        public async Task<IActionResult> GetComments(int bugId)
        {
            var result = await _commentService.GetCommentsByBugIdAsync(bugId);
            return result.Success ? Ok(result.Data) : StatusCode(result.StatusCode, new { message = result.ErrorMessage });
        }

        [HttpPost("{bugId}")]
        public async Task<IActionResult> AddComment(int bugId, CreateCommentDto dto)
        {
            var result = await _commentService.AddCommentAsync(bugId, dto, GetUserId(), GetRole());
            return result.Success ? Ok(result.Data) : StatusCode(result.StatusCode, new { message = result.ErrorMessage });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateComment(int id, UpdateCommentDto dto)
        {
            var result = await _commentService.UpdateCommentAsync(id, dto, GetUserId(), GetRole());
            return result.Success ? Ok(result.Data) : StatusCode(result.StatusCode, new { message = result.ErrorMessage });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteComment(int id)
        {
            var result = await _commentService.DeleteCommentAsync(id, GetUserId(), GetRole());
            return result.Success ? Ok(new { message = "Comment deleted." }) : StatusCode(result.StatusCode, new { message = result.ErrorMessage });
        }
    }
}