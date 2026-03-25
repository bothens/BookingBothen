namespace FlightAutocomplete.Api.Models;

public class FlightSearchRequest
{
    public string? From { get; set; }

    public string? StartDate { get; set; }

    public string? EndDate { get; set; }

    public string? Travelers { get; set; }
}
