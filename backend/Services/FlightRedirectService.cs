using FlightAutocomplete.Api.Models;

namespace FlightAutocomplete.Api.Services;

public class FlightRedirectService : IFlightRedirectService
{
    public string BuildRedirectUrl(FlightSearchRequest request)
    {
        var from = string.IsNullOrWhiteSpace(request.From) ? "Göteborg" : request.From.Trim();
        var fromEncoded = Uri.EscapeDataString(from);

        // Google Flights is more reliable here when we keep the query simple.
        if (!string.IsNullOrWhiteSpace(request.StartDate))
        {
            var startDate = request.StartDate.Trim();
            return $"https://www.google.com/travel/flights?q={fromEncoded}%20to%20Alicante%20{startDate}";
        }

        return $"https://www.google.com/travel/flights?q={fromEncoded}%20to%20Alicante";
    }
}
