namespace BugTrackerApi.Services
{
    public class ServiceResult<T>
    {
        public bool Success { get; set; }
        public string? ErrorMessage { get; set; }
        public int StatusCode { get; set; } = 200;
        public T? Data { get; set; }

        public static ServiceResult<T> Ok(T data) => new()
        {
            Success = true,
            Data = data,
            StatusCode = 200
        };

        public static ServiceResult<T> Fail(string message, int statusCode = 400) => new()
        {
            Success = false,
            ErrorMessage = message,
            StatusCode = statusCode
        };
    }
}