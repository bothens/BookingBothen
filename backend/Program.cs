using FlightAutocomplete.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

// AirportService reads the local JSON file and serves autocomplete results.
builder.Services.AddSingleton<IAirportService, AirportService>();
builder.Services.AddSingleton<IFlightRedirectService, FlightRedirectService>();

var app = builder.Build();

app.MapControllers();

app.Run();
