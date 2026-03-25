using FlightAutocomplete.Api.Models;
using FlightAutocomplete.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace FlightAutocomplete.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FlightsController : ControllerBase
{
    private readonly IFlightRedirectService _flightRedirectService;

    public FlightsController(IFlightRedirectService flightRedirectService)
    {
        _flightRedirectService = flightRedirectService;
    }

    [HttpGet]
    public IActionResult Search([FromQuery] FlightSearchRequest request)
    {
        var redirectUrl = _flightRedirectService.BuildRedirectUrl(request);
        return Redirect(redirectUrl);
    }
}
