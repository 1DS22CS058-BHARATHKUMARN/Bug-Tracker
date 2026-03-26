using BugTrackerApi.DTOs.Tags;
using BugTrackerApi.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BugTrackerApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TagsController : ControllerBase
    {
        private readonly ITagService _tagService;

        public TagsController(ITagService tagService)
        {
            _tagService = tagService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _tagService.GetAllTagsAsync();
            return Ok(result.Data);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateTagDto dto)
        {
            var result = await _tagService.CreateTagAsync(dto);
            return result.Success ? Ok(result.Data) : StatusCode(result.StatusCode, new { message = result.ErrorMessage });
        }

        [HttpPost("{bugId}/assign")]
        public async Task<IActionResult> AssignTag(int bugId, AssignTagDto dto)
        {
            var result = await _tagService.AssignTagAsync(bugId, dto.TagId);
            return result.Success ? Ok(new { message = "Tag assigned." }) : StatusCode(result.StatusCode, new { message = result.ErrorMessage });
        }

        [HttpDelete("{bugId}/tags/{tagId}")]
        public async Task<IActionResult> RemoveTag(int bugId, int tagId)
        {
            var result = await _tagService.RemoveTagAsync(bugId, tagId);
            return result.Success ? Ok(new { message = "Tag removed." }) : StatusCode(result.StatusCode, new { message = result.ErrorMessage });
        }
    }
}