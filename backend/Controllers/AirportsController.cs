using FlightAutocomplete.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace FlightAutocomplete.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AirportsController : ControllerBase
{
    private readonly IAirportService _airportService;

    public AirportsController(IAirportService airportService)
    {
        _airportService = airportService;
    }

    [HttpGet("search")]
    public IActionResult Search([FromQuery] string? query)
    {
        // Return an empty list instead of an error when the user has not typed enough yet.
        var results = _airportService.Search(query);
        return Ok(results);
    }
}
