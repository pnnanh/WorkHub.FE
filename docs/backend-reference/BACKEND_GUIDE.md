# WorkHub Backend - Technical Guide

> **Consolidated guide covering configuration, advanced features, database optimization, and implementation status**

---

## 📋 Table of Contents

### Part 1: Configuration
- [Configuration Files](#-configuration-files)
- [Connection Strings](#-connection-strings)
- [JWT Authentication](#-jwt-authentication)
- [Redis Cache](#-redis-cache)
- [Outbox Settings](#-outbox-settings)
- [Email Settings](#-email-settings)
- [Logging (Serilog)](#-logging-serilog)
- [CORS Settings](#-cors-settings)
- [Kestrel Server](#️-kestrel-server)
- [Environment Variables](#-environment-variables)

### Part 2: Advanced Features
- [Outbox Pattern](#-outbox-pattern)
- [Idempotency](#-idempotency)
- [Scheduled Jobs Pattern](#-scheduled-jobs-pattern)
- [Background Services](#-background-services)
- [Distributed Rate Limiting](#-distributed-rate-limiting)
- [RabbitMQ Messaging](#-rabbitmq-messaging)
- [Read Replica Support](#️-read-replica-support)
- [Tag-Based Cache Invalidation](#️-tag-based-cache-invalidation)
- [Caching](#-caching)
- [Validation Pipeline](#-validation-pipeline)
- [Security Features](#-security-features)
- [Error Handling](#-error-handling)
- [Observability](#-observability)

### Part 3: Database Optimization
- [Index Strategy](#-index-strategy)
- [Index Design Principles](#-index-design-principles)
- [Query Optimization Patterns](#-query-optimization-patterns)
- [EF Core Optimization](#-ef-core-optimization)
- [Connection Pooling](#-connection-pooling)
- [Monitoring Queries](#-monitoring-queries)

### Part 4: Implementation Status
- [Modules Summary](#-modules-summary)
- [Complete API Reference](#-complete-api-reference)
- [Roles & Permissions](#-roles-&-permissions)
- [SignalR Real-Time Hubs](#-signalr-real-time-hubs)

---

# Part 1: Configuration Reference

Complete reference for all configuration options in WorkHub Backend.

## 📁 Configuration Files

| File | Purpose | Environment |
|------|---------|-------------|
| `appsettings.json` | Base configuration | All |
| `appsettings.Development.json` | Development overrides | Development |
| `appsettings.Production.json` | Production settings | Production |
| `appsettings.Staging.json` | Staging settings | Staging |

**Loading Order:**
1. `appsettings.json` (base)
2. `appsettings.{Environment}.json` (overrides)
3. Environment variables (highest priority)
4. Command-line arguments

---

## 🔌 Connection Strings

### SQL Server

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=.;Database=WorkHub;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true"
  }
}
```

**Parameters:**

| Parameter | Description | Default |
|-----------|-------------|---------|
| `Server` | SQL Server instance | Required |
| `Database` | Database name | Required |
| `Trusted_Connection` | Use Windows Auth | `True` |
| `User Id` | SQL user (if not Windows Auth) | - |
| `Password` | SQL password | - |
| `TrustServerCertificate` | Trust self-signed certs | `False` |
| `MultipleActiveResultSets` | Allow multiple result sets | `False` |
| `Command Timeout` | Query timeout (seconds) | `30` |
| `Connection Timeout` | Connection timeout (seconds) | `15` |
| `Max Pool Size` | Max connection pool size | `100` |
| `Min Pool Size` | Min connection pool size | `0` |

**Examples:**

```json
// Local development with Windows Auth
"DefaultConnection": "Server=(localdb)\\MSSQLLocalDB;Database=WorkHub;Trusted_Connection=True;TrustServerCertificate=True"

// SQL Server with SQL Auth
"DefaultConnection": "Server=db.example.com;Database=WorkHub;User Id=sa;Password=YourPassword;TrustServerCertificate=True"

// Azure SQL
"DefaultConnection": "Server=tcp:workhub.database.windows.net,1433;Database=WorkHub;User ID=admin;Password=YourPassword;Encrypt=True;Connection Timeout=30"
```

---

## 🔐 JWT Authentication

```json
{
  "Jwt": {
    "SecretKey": "your-256-bit-secret-key-minimum-32-characters-long",
    "Issuer": "WorkHub",
    "Audience": "WorkHub.Users",
    "AccessTokenExpirationMinutes": 15,
    "RefreshTokenExpirationDays": 7
  }
}
```

**Parameters:**

| Parameter | Description | Default | Constraints |
|-----------|-------------|---------|-------------|
| `SecretKey` | Signing key for JWT | Required | Min 32 characters |
| `Issuer` | Token issuer claim | Required | Must match validation |
| `Audience` | Token audience claim | Required | Must match validation |
| `AccessTokenExpirationMinutes` | Access token lifetime | `15` | Recommended: 5-60 |
| `RefreshTokenExpirationDays` | Refresh token lifetime | `7` | Recommended: 1-30 |

**Security Recommendations:**
- Use at least 256-bit (32+ characters) secret key
- Store secret key in environment variables or Key Vault
- Keep access token expiration short (15-30 minutes)
- Rotate secret keys periodically

---

## 💾 Redis Cache

```json
{
  "Redis": {
    "ConnectionString": "localhost:6379",
    "InstanceName": "WorkHub:",
    "DefaultExpirationMinutes": 30,
    "ConnectTimeout": 5000,
    "SyncTimeout": 5000,
    "AbortOnConnectFail": false
  }
}
```

**Parameters:**

| Parameter | Description | Default |
|-----------|-------------|---------|
| `ConnectionString` | Redis server address | `localhost:6379` |
| `InstanceName` | Key prefix for all cache entries | `WorkHub:` |
| `DefaultExpirationMinutes` | Default cache TTL | `30` |
| `ConnectTimeout` | Connection timeout (ms) | `5000` |
| `SyncTimeout` | Sync operation timeout (ms) | `5000` |
| `AbortOnConnectFail` | Abort if can't connect | `false` |

**Connection String Formats:**

```json
// Local Redis
"ConnectionString": "localhost:6379"

// Redis with password
"ConnectionString": "localhost:6379,password=YourPassword"

// Azure Redis
"ConnectionString": "workhub.redis.cache.windows.net:6380,password=YourAccessKey,ssl=True,abortConnect=False"

// Redis Cluster
"ConnectionString": "redis1:6379,redis2:6379,redis3:6379"

// With multiple options
"ConnectionString": "localhost:6379,password=secret,ssl=False,connectTimeout=5000,syncTimeout=5000"
```

---

## 📤 Outbox Settings

```json
{
  "Outbox": {
    "ProcessingIntervalSeconds": 5,
    "BatchSize": 100,
    "MaxRetryAttempts": 5,
    "RetentionDays": 7,
    "CleanupEnabled": true,
    "CleanupIntervalHours": 1
  }
}
```

**Parameters:**

| Parameter | Description | Default | Recommendation |
|-----------|-------------|---------|----------------|
| `ProcessingIntervalSeconds` | Polling interval | `5` | 1-10 seconds |
| `BatchSize` | Messages per batch | `100` | 50-500 |
| `MaxRetryAttempts` | Max retries before poison | `5` | 3-10 |
| `RetentionDays` | Keep processed messages | `7` | 7-30 days |
| `CleanupEnabled` | Auto-cleanup old messages | `true` | Keep enabled |
| `CleanupIntervalHours` | Cleanup frequency | `1` | 1-24 hours |

---

## 📧 Email Settings

```json
{
  "Email": {
    "Provider": "Smtp",
    "FromAddress": "noreply@workhub.com",
    "FromName": "WorkHub",
    "Smtp": {
      "Host": "smtp.example.com",
      "Port": 587,
      "Username": "your-username",
      "Password": "your-password",
      "EnableSsl": true
    },
    "SendGrid": {
      "ApiKey": "your-sendgrid-api-key"
    },
    "TemplatesPath": "EmailTemplates"
  }
}
```

**SMTP Parameters:**

| Parameter | Description | Default |
|-----------|-------------|---------|
| `Host` | SMTP server hostname | Required |
| `Port` | SMTP port | `587` |
| `Username` | SMTP username | - |
| `Password` | SMTP password | - |
| `EnableSsl` | Use TLS/SSL | `true` |

**Common SMTP Configurations:**

```json
// Gmail
"Smtp": {
  "Host": "smtp.gmail.com",
  "Port": 587,
  "Username": "your-email@gmail.com",
  "Password": "app-password",
  "EnableSsl": true
}

// Outlook/Office 365
"Smtp": {
  "Host": "smtp.office365.com",
  "Port": 587,
  "Username": "your-email@company.com",
  "Password": "your-password",
  "EnableSsl": true
}

// Amazon SES
"Smtp": {
  "Host": "email-smtp.us-east-1.amazonaws.com",
  "Port": 587,
  "Username": "your-ses-smtp-user",
  "Password": "your-ses-smtp-password",
  "EnableSsl": true
}
```

---

## 📝 Logging (Serilog)

```json
{
  "Serilog": {
    "Using": ["Serilog.Sinks.Console", "Serilog.Sinks.File"],
    "MinimumLevel": {
      "Default": "Information",
      "Override": {
        "Microsoft": "Warning",
        "Microsoft.Hosting.Lifetime": "Information",
        "Microsoft.EntityFrameworkCore": "Warning",
        "Microsoft.EntityFrameworkCore.Database.Command": "Warning",
        "System": "Warning"
      }
    },
    "WriteTo": [
      {
        "Name": "Console",
        "Args": {
          "outputTemplate": "[{Timestamp:HH:mm:ss} {Level:u3}] {SourceContext} | {Message:lj}{NewLine}{Exception}"
        }
      },
      {
        "Name": "File",
        "Args": {
          "path": "logs/workhub-.log",
          "rollingInterval": "Day",
          "retainedFileCountLimit": 30,
          "fileSizeLimitBytes": 10485760,
          "outputTemplate": "{Timestamp:yyyy-MM-dd HH:mm:ss.fff} [{Level:u3}] {CorrelationId} | {SourceContext} | {Message:lj}{NewLine}{Exception}"
        }
      }
    ],
    "Enrich": ["FromLogContext", "WithMachineName", "WithThreadId", "WithCorrelationId"],
    "Properties": {
      "Application": "WorkHub.WebApi"
    }
  }
}
```

**Log Levels:**

| Level | Value | Usage |
|-------|-------|-------|
| `Verbose` | 0 | Detailed debugging |
| `Debug` | 1 | Development debugging |
| `Information` | 2 | Normal operations |
| `Warning` | 3 | Unusual situations |
| `Error` | 4 | Errors and exceptions |
| `Fatal` | 5 | Critical failures |

**Enable SQL Query Logging:**
```json
"Override": {
  "Microsoft.EntityFrameworkCore.Database.Command": "Information"
}
```

---

## 🌐 CORS Settings

```json
{
  "Cors": {
    "AllowedOrigins": [
      "https://workhub.example.com",
      "https://app.workhub.example.com"
    ],
    "AllowedMethods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    "AllowedHeaders": ["Content-Type", "Authorization", "X-Correlation-ID"],
    "ExposedHeaders": ["X-Total-Count", "X-Page-Number", "X-Page-Size"],
    "AllowCredentials": true,
    "MaxAge": 600
  }
}
```

**Parameters:**

| Parameter | Description | Default |
|-----------|-------------|---------|
| `AllowedOrigins` | Allowed request origins | Required |
| `AllowedMethods` | Allowed HTTP methods | All |
| `AllowedHeaders` | Allowed request headers | All |
| `ExposedHeaders` | Headers exposed to browser | None |
| `AllowCredentials` | Allow cookies/auth | `false` |
| `MaxAge` | Preflight cache (seconds) | `0` |

---

## ⚙️ Kestrel Server

```json
{
  "Kestrel": {
    "Endpoints": {
      "Http": {
        "Url": "http://localhost:5000"
      },
      "Https": {
        "Url": "https://localhost:7117",
        "Certificate": {
          "Path": "certificate.pfx",
          "Password": "cert-password"
        }
      }
    },
    "Limits": {
      "MaxConcurrentConnections": 1000,
      "MaxConcurrentUpgradedConnections": 1000,
      "MaxRequestBodySize": 104857600,
      "KeepAliveTimeout": "00:02:00",
      "RequestHeadersTimeout": "00:00:30"
    }
  }
}
```

**Limit Parameters:**

| Parameter | Description | Default |
|-----------|-------------|---------|
| `MaxConcurrentConnections` | Max concurrent connections | Unlimited |
| `MaxConcurrentUpgradedConnections` | Max WebSocket connections | Unlimited |
| `MaxRequestBodySize` | Max request body (bytes) | 30 MB |
| `KeepAliveTimeout` | Keep-alive timeout | 2 minutes |
| `RequestHeadersTimeout` | Headers timeout | 30 seconds |

---

## 🌍 Environment Variables

Override any configuration using environment variables:

```bash
# Connection string
ConnectionStrings__DefaultConnection="Server=...;Database=..."

# JWT settings
Jwt__SecretKey="your-secret-key"
Jwt__AccessTokenExpirationMinutes=30

# Redis
Redis__ConnectionString="redis.example.com:6379"

# Logging
Serilog__MinimumLevel__Default="Debug"
```

**Pattern:** `Section__Key=Value` (double underscore)

**Docker Compose Example:**
```yaml
environment:
  - ConnectionStrings__DefaultConnection=Server=db;Database=WorkHub;...
  - Jwt__SecretKey=${JWT_SECRET}
  - Redis__ConnectionString=redis:6379
```

**Azure App Service:**
Configure in Application Settings as:
- Name: `ConnectionStrings__DefaultConnection`
- Value: `Server=...`

---

## 📦 Complete Configuration Example

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=.;Database=WorkHub;Trusted_Connection=True;TrustServerCertificate=True"
  },
  "Jwt": {
    "SecretKey": "your-256-bit-secret-key-minimum-32-characters",
    "Issuer": "WorkHub",
    "Audience": "WorkHub.Users",
    "AccessTokenExpirationMinutes": 15,
    "RefreshTokenExpirationDays": 7
  },
  "Redis": {
    "ConnectionString": "localhost:6379",
    "InstanceName": "WorkHub:",
    "DefaultExpirationMinutes": 30
  },
  "Outbox": {
    "ProcessingIntervalSeconds": 5,
    "BatchSize": 100,
    "MaxRetryAttempts": 5,
    "RetentionDays": 7
  },
  "Email": {
    "Provider": "Smtp",
    "FromAddress": "noreply@workhub.com",
    "FromName": "WorkHub",
    "Smtp": {
      "Host": "smtp.example.com",
      "Port": 587,
      "EnableSsl": true
    }
  },
  "Serilog": {
    "MinimumLevel": {
      "Default": "Information"
    },
    "WriteTo": [
      { "Name": "Console" }
    ]
  },
  "Kestrel": {
    "Limits": {
      "MaxRequestBodySize": 104857600
    }
  }
}
```

---

# Part 2: Advanced Features

This section covers advanced architectural patterns and features implemented in the WorkHub Backend.

## 📬 Outbox Pattern

The Outbox Pattern ensures reliable event publishing by persisting domain events atomically with business data before publishing them asynchronously.

### Why Outbox Pattern?

**Problem:**
- Publishing events after database commit can fail (network issues, service down)
- Database changes succeed but events are lost
- Inconsistent state between services

**Solution:**
- Store events in the same database transaction as business data
- Background process publishes events asynchronously
- Retry mechanism for failed deliveries
- Guaranteed at-least-once delivery

### Key Components

#### 1. OutboxInterceptor
Intercepts EF Core SaveChanges to capture domain events:

```csharp
// Location: src/BuildingBlocks/Persistence/OutboxInterceptor.cs
public sealed class OutboxInterceptor : SaveChangesInterceptor
{
    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken cancellationToken = default)
    {
        var dbContext = eventData.Context;
        
        // 1. Collect domain events from all aggregates
        var outboxMessages = ConvertDomainEventsToOutboxMessages(dbContext);
        
        // 2. Persist in same transaction
        await PersistOutboxMessagesAsync(dbContext, outboxMessages, cancellationToken);
        
        return await base.SavingChangesAsync(eventData, result, cancellationToken);
    }
}
```

#### 2. OutboxMessage
The persisted event record:

```csharp
// Location: src/BuildingBlocks/Outbox/OutboxMessage.cs
public sealed class OutboxMessage
{
    public Guid MessageId { get; private set; }
    public string AggregateType { get; private set; }
    public string AggregateId { get; private set; }
    public string EventType { get; private set; }
    public string EventData { get; private set; }
    public string? CorrelationId { get; private set; }
    public DateTime OccurredOn { get; private set; }
    public DateTime? ProcessedOn { get; private set; }
    public int RetryCount { get; private set; }
    public string? Error { get; private set; }
}
```

#### 3. OutboxProcessor
Processes messages in batches:

```csharp
// Location: src/BuildingBlocks/Outbox/OutboxProcessor.cs
public async Task ProcessAsync(CancellationToken cancellationToken = default)
{
    var messages = await _outboxRepository.GetUnprocessedAsync(_options.BatchSize, cancellationToken);

    foreach (var message in messages)
    {
        if (message.RetryCount >= _options.MaxRetryAttempts)
        {
            _logger.LogCritical("Poison message: {MessageId}", message.MessageId);
            continue;
        }

        try
        {
            var domainEvent = JsonSerializer.Deserialize(message.EventData, eventType);
            await _publisher.Publish(domainEvent, cancellationToken);
            message.MarkAsProcessed();
        }
        catch (Exception ex)
        {
            message.MarkAsFailed(ex.Message);
        }

        await _outboxRepository.UpdateAsync(message, cancellationToken);
    }
}
```

---

## 🔁 Idempotency

Ensures event handlers process each message exactly once, even with retries.

### Implementation

```csharp
// Location: src/BuildingBlocks/Idempotency/IIdempotencyStore.cs
public interface IIdempotencyStore
{
    Task<bool> HasProcessedAsync(Guid messageId, string handlerType, CancellationToken ct);
    Task MarkAsProcessedAsync(Guid messageId, string handlerType, string? data, CancellationToken ct);
    Task MarkAsFailedAsync(Guid messageId, string handlerType, string error, CancellationToken ct);
}
```

### Usage in Event Handlers

```csharp
public class TaskAssignedNotificationHandler : INotificationHandler<TaskAssignedDomainEvent>
{
    public async Task Handle(TaskAssignedDomainEvent notification, CancellationToken ct)
    {
        var messageId = notification.EventId;
        var handlerType = nameof(TaskAssignedNotificationHandler);

        // Check if already processed
        if (await _idempotency.HasProcessedAsync(messageId, handlerType, ct))
        {
            _logger.LogInformation("Duplicate event {MessageId}, skipping", messageId);
            return;
        }

        // Process the event
        await CreateNotificationForAssignee(notification, ct);

        // Mark as processed
        await _idempotency.MarkAsProcessedAsync(messageId, handlerType, null, ct);
    }
}
```

---

## ⏰ Scheduled Jobs Pattern

The Scheduled Jobs pattern provides runtime job scheduling, following the same architecture as the Outbox pattern.

### Key Components

#### 1. ScheduledJob Entity

```csharp
// Location: src/BuildingBlocks/ScheduledJobs/ScheduledJob.cs
public sealed class ScheduledJob
{
    public Guid Id { get; private set; }
    public string JobType { get; set; }
    public string Payload { get; set; }
    public DateTime ScheduledAt { get; set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime? CompletedAt { get; set; }
    public ScheduledJobStatus Status { get; set; }
    public int RetryCount { get; set; }
    public int MaxRetries { get; set; } = 3;
    public string? ErrorMessage { get; set; }
    public int Priority { get; set; } = 100;
    public Guid? EntityId { get; set; }
    public string? EntityType { get; set; }

    public void MarkAsFailed(string errorMessage)
    {
        RetryCount++;
        ErrorMessage = errorMessage;
        
        if (RetryCount >= MaxRetries)
        {
            Status = ScheduledJobStatus.Failed;
        }
        else
        {
            // Exponential backoff
            Status = ScheduledJobStatus.Pending;
            ScheduledAt = DateTime.UtcNow.AddMinutes(RetryCount * RetryCount);
        }
    }
}
```

#### 2. Job Handler Interface

```csharp
public interface IScheduledJobHandler
{
    string JobType { get; }
    Task HandleAsync(ScheduledJob job, CancellationToken cancellationToken = default);
}

public static class JobTypes
{
    public const string TaskReminder = "task.reminder";
    public const string MeetingReminder = "meeting.reminder";
    public const string EmailNotification = "email.notification";
}
```

### Usage Example

```csharp
// In MeetingService when creating a meeting
public async Task CreateMeetingAsync(Meeting meeting)
{
    await _dbContext.Meetings.AddAsync(meeting);
    await _dbContext.SaveChangesAsync();

    // Schedule reminder 15 minutes before meeting
    await _jobScheduler.ScheduleAsync(
        JobTypes.MeetingReminder,
        new MeetingReminderPayload(
            meeting.Id,
            meeting.OrganizerId,
            meeting.OrganizerEmail,
            meeting.Title,
            meeting.StartTime,
            meeting.Location,
            meeting.MeetingUrl),
        meeting.StartTime.AddMinutes(-15),
        priority: 50,
        entityId: meeting.Id,
        entityType: "Meeting");
}
```

### Comparison: Outbox vs Scheduled Jobs

| Aspect | Outbox Pattern | Scheduled Jobs |
|--------|---------------|----------------|
| **Purpose** | Reliable event publishing | Delayed/scheduled execution |
| **Trigger** | After domain event raised | At specific DateTime |
| **Processing** | ASAP after creation | At ScheduledAt time |
| **Use Cases** | Notifications, cross-module events | Reminders, scheduled reports |

---

## 🔄 Background Services

The `WorkHub.OutboxWorker` project contains background services for various tasks.

### Service Overview

| Service | Purpose | Schedule |
|---------|---------|----------|
| `OutboxBackgroundService` | Process domain events | Every 5 seconds |
| `ScheduledJobBackgroundService` | Process scheduled jobs | Every 30 seconds |
| `CleanupBackgroundService` | Clean old data | Every hour |
| `ReminderBackgroundService` | Send reminders (legacy) | Every minute |

---

## 🚦 Distributed Rate Limiting

Redis-backed distributed rate limiting for API protection across multiple instances.

### Redis Rate Limiter (Sliding Window)

```csharp
// Location: src/Infrastructure/RateLimiting/RedisRateLimiter.cs
public sealed class RedisRateLimiter : IDistributedRateLimiter
{
    public async Task<RateLimitResult> CheckRateLimitAsync(
        string key, int maxRequests, TimeSpan window, CancellationToken ct)
    {
        var db = _redis.GetDatabase();
        var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        var windowStart = now - (long)window.TotalSeconds();
        
        // Lua script for atomic sliding window operation
        var script = @"
            redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', ARGV[1])
            local count = redis.call('ZCARD', KEYS[1])
            if count < tonumber(ARGV[2]) then
                redis.call('ZADD', KEYS[1], ARGV[3], ARGV[3])
                redis.call('EXPIRE', KEYS[1], ARGV[4])
                return {1, count + 1, tonumber(ARGV[2])}
            else
                return {0, count, tonumber(ARGV[2])}
            end
        ";

        var result = await db.ScriptEvaluateAsync(script, ...);
        return new RateLimitResult(...);
    }
}
```

### Configuration

```json
{
  "RateLimiting": {
    "EnableDistributed": true,
    "DefaultRequestsPerMinute": 100,
    "AuthRequestsPerMinute": 10,
    "FileUploadRequestsPerMinute": 20
  }
}
```

---

## 📨 RabbitMQ Messaging

Async messaging infrastructure for decoupled, scalable event processing.

### Message Bus Interface

```csharp
public interface IMessageBus
{
    Task PublishAsync<T>(T message, CancellationToken ct = default) where T : class;
    Task PublishAsync<T>(T message, string routingKey, CancellationToken ct = default) where T : class;
}

public interface IMessageConsumer<TMessage> where TMessage : class
{
    Task HandleAsync(TMessage message, CancellationToken ct = default);
}
```

### Configuration

```json
{
  "RabbitMQ": {
    "HostName": "localhost",
    "Port": 5672,
    "UserName": "workhub",
    "Password": "workhub_secret",
    "VirtualHost": "/",
    "EventsExchange": "workhub.events",
    "PrefetchCount": 10
  }
}
```

---

## 🗄️ Read Replica Support

Database read/write splitting for improved read scalability.

### Connection Router

```csharp
public interface IConnectionRouter
{
    string GetReadConnectionString();
    string GetWriteConnectionString();
    bool IsReadReplicaAvailable();
}
```

### Configuration

```json
{
  "Database": {
    "PrimaryConnection": "Server=primary;Database=WorkHub;...",
    "ReadReplicaConnection": "Server=replica;Database=WorkHub;...;ApplicationIntent=ReadOnly",
    "EnableReadReplica": true,
    "ReadReplicaPercentage": 100
  }
}
```

---

## 🏷️ Tag-Based Cache Invalidation

Efficiently invalidate related cache entries using tags.

### Tagged Cache Service

```csharp
public interface ITaggedCacheService
{
    Task<T?> GetAsync<T>(string key, CancellationToken ct = default);
    Task SetAsync<T>(string key, T value, TimeSpan? expiration = null, string[]? tags = null, CancellationToken ct = default);
    Task InvalidateByTagAsync(string tag, CancellationToken ct = default);
}
```

### Usage

```csharp
// Cache with tags
await _taggedCache.SetAsync(
    $"user:{userId}:profile",
    userProfile,
    TimeSpan.FromMinutes(30),
    tags: new[] { CacheKeys.Tags.UserTag(userId), CacheKeys.Tags.OrganizationTag(orgId) });

// Invalidate all entries for a user
await _taggedCache.InvalidateByTagAsync(CacheKeys.Tags.UserTag(userId));
```

---

## 💾 Caching

Redis-based distributed caching for improved performance.

### Cache Service

```csharp
public interface ICacheService
{
    Task<T?> GetAsync<T>(string key, CancellationToken ct = default);
    Task SetAsync<T>(string key, T value, TimeSpan? expiration = null, CancellationToken ct = default);
    Task RemoveAsync(string key, CancellationToken ct = default);
    Task RemoveByPrefixAsync(string prefix, CancellationToken ct = default);
}
```

### Cached Query Pattern

```csharp
public record GetTaskDetailsQuery(Guid TaskId) : IQuery<Result<TaskDetailsDto>>, ICachedQuery
{
    public string CacheKey => $"task:{TaskId}";
    public TimeSpan? Expiration => TimeSpan.FromMinutes(5);
}
```

---

## ✅ Validation Pipeline

Automatic validation using FluentValidation with MediatR pipeline behavior.

### Creating Validators

```csharp
public class CreateTaskCommandValidator : AbstractValidator<CreateTaskCommand>
{
    public CreateTaskCommandValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Title is required")
            .MaximumLength(200).WithMessage("Title cannot exceed 200 characters");

        RuleFor(x => x.OrganizationId)
            .NotEmpty().WithMessage("Organization is required");

        RuleFor(x => x.DueDate)
            .GreaterThan(DateTime.UtcNow).WithMessage("Due date must be in the future")
            .When(x => x.DueDate.HasValue);
    }
}
```

---

## 🔒 Security Features

### Token Blacklisting

```csharp
public interface ITokenBlacklistService
{
    Task BlacklistTokenAsync(string token, DateTime expiresAt, CancellationToken ct = default);
    Task<bool> IsBlacklistedAsync(string token, CancellationToken ct = default);
}
```

### Permission-Based Authorization

```csharp
public static class Permissions
{
    public const string TaskCreate = "task:create";
    public const string TaskRead = "task:read";
    public const string TaskUpdate = "task:update";
    public const string TaskDelete = "task:delete";
}
```

---

## ⚠️ Error Handling

### Result Pattern

```csharp
// Success
return Result.Success(taskId);
return Result<TaskDto>.Success(dto);

// Failure
return Result.Failure(Error.NotFound("Task.NotFound", "Task not found"));
return Result.Failure(Error.Validation("Task.InvalidStatus", "Invalid status transition"));
return Result.Failure(Error.Conflict("Task.AlreadyCompleted", "Task is already completed"));
```

### Error Types

- `None` - Success
- `Validation` - Input validation errors
- `NotFound` - Resource not found
- `Conflict` - Business rule violation
- `Unauthorized` - Auth required
- `Forbidden` - Insufficient permissions
- `Internal` - Server errors

---

## 📊 Observability

### Structured Logging (Serilog)

```csharp
// Configuration in Program.cs
builder.Host.UseSerilog((context, configuration) =>
    configuration.ReadFrom.Configuration(context.Configuration));
```

### Correlation ID Middleware

```csharp
app.Use(async (context, next) =>
{
    var correlationId = context.Request.Headers["X-Correlation-ID"].FirstOrDefault()
        ?? Guid.NewGuid().ToString();
    
    context.Response.Headers["X-Correlation-ID"] = correlationId;
    using (LogContext.PushProperty("CorrelationId", correlationId))
    {
        await next();
    }
});
```

### Health Checks

```csharp
app.MapHealthChecks("/health", new HealthCheckOptions
{
    ResponseWriter = UIResponseWriter.WriteHealthCheckUIResponse
});
```

---

## ✅ Feature Implementation Status

| Feature | Status |
|---------|--------|
| **Outbox Pattern** | ✅ Implemented |
| **Scheduled Jobs** | ✅ Implemented |
| **Redis Session Store** | ✅ Implemented (Optional) |
| **Elasticsearch Search** | ✅ Implemented (Optional) |
| **Distributed Rate Limiting** | ✅ Implemented |
| **RabbitMQ Messaging** | ✅ Implemented |
| **SignalR Redis Backplane** | ✅ Implemented |
| **Tag-Based Caching** | ✅ Implemented |
| **Read Replica Support** | ✅ Implemented |
| **Idempotency Store** | ✅ Implemented |

---

# Part 3: Database Optimization

## 📊 Index Strategy

### Created Indexes (30 total)

#### Tasks Module (4 indexes)
1. **IX_Tasks_Status_DueDate** - Task filtering by status and due date
2. **IX_Tasks_AssigneeId_Status** - User's tasks query
3. **IX_Tasks_ProjectId_Status** - Project tasks
4. **IX_Tasks_DueDate_Status** - Overdue tasks query

#### Meetings Module (4 indexes)
5. **IX_Meetings_StartTime_Status** - Upcoming meetings
6. **IX_Meetings_OrganizerUserId_StartTime** - User's organized meetings
7. **IX_MeetingAttendees_MeetingId** - Meeting attendees lookup
8. **IX_MeetingAttendees_UserId_ResponseStatus** - User's attended meetings

#### Notifications Module (2 indexes)
9. **IX_Notifications_UserId_IsRead_CreatedAt** - Unread notifications (filtered)
10. **IX_Notifications_UserId_Type** - Notification type filtering

#### Teams Module (2 indexes)
11. **IX_TeamMembers_TeamId_Role** - Team members lookup
12. **IX_TeamMembers_UserId** - User's teams

#### Organization Module (2 indexes)
13. **IX_OrganizationMembers_OrganizationId_Role** - Organization members
14. **IX_OrganizationMembers_UserId** - User's organizations

#### Chat Module (2 indexes)
15. **IX_Messages_RoomId_SentAt** - Room messages chronological
16. **IX_MessageReadStatus_UserId_IsRead** - Unread messages (filtered)

#### Calendar Module (2 indexes)
17. **IX_CalendarEvents_UserId_StartTime** - User's calendar events
18. **IX_CalendarEvents_RecurrenceId** - Recurring event instances (filtered)

#### File Storage Module (2 indexes)
19. **IX_Files_UploadedBy_UploadedAt** - User's files (filtered)
20. **IX_Files_IsDeleted_DeletedAt** - Soft-deleted files (filtered)

#### Outbox Module (2 indexes)
21. **IX_OutboxMessages_ProcessedOnUtc** - Unprocessed messages (filtered)
22. **IX_OutboxMessages_ProcessedOnUtc_Cleanup** - Processed messages cleanup

#### Auth Module (2 indexes)
23. **IX_RefreshTokens_Token** - Refresh token lookup (filtered)
24. **IX_RefreshTokens_ExpiresAt** - Expired token cleanup (filtered)

#### Audit Log Module (2 indexes)
25. **IX_AuditLogs_UserId_Timestamp** - User activity logs
26. **IX_AuditLogs_EntityType_EntityId_Timestamp** - Entity audit trail

---

## 🎯 Index Design Principles

### Filtered Indexes
Used when querying subsets of data:
- `WHERE IsDeleted = 0`
- `WHERE IsRead = 0`
- `WHERE ProcessedOnUtc IS NULL`

**Benefits:**
- Smaller index size
- Faster queries
- Lower maintenance cost

### Covering Indexes
Include frequently accessed columns:
```sql
CREATE INDEX IX_Example
ON table (KeyColumn)
INCLUDE (Column1, Column2, Column3);
```

**Benefits:**
- Avoids key lookups
- Faster query execution
- Reduced I/O

### Composite Indexes
Multiple columns in index key:
```sql
CREATE INDEX IX_Example
ON table (Column1, Column2, Column3);
```

**Order matters:**
1. Equality columns first
2. Inequality columns next
3. Sort columns last

---

## 🔍 Query Optimization Patterns

### Pattern 1: User's Unread Notifications
**Query:**
```csharp
var notifications = await _context.Notifications
    .Where(n => n.UserId == userId && !n.IsRead)
    .OrderByDescending(n => n.CreatedAt)
    .ToListAsync();
```

**Index Used:** `IX_Notifications_UserId_IsRead_CreatedAt` (filtered)

**Performance:**
- ✅ Index seek (fast)
- ✅ No table scan
- ✅ No lookups needed

### Pattern 2: User's Overdue Tasks
**Query:**
```csharp
var tasks = await _context.Tasks
    .Where(t => t.AssigneeId == userId 
        && t.DueDate < DateTime.UtcNow 
        && t.Status != TaskStatus.Completed)
    .ToListAsync();
```

**Index Used:** `IX_Tasks_AssigneeId_Status` (composite)

**Performance:**
- ✅ Index seek on AssigneeId
- ✅ Filter on Status
- ✅ Covering index (no lookups)

### Pattern 3: Upcoming Meetings
**Query:**
```csharp
var meetings = await _context.Meetings
    .Where(m => m.StartTime >= DateTime.UtcNow 
        && m.Status == MeetingStatus.Scheduled)
    .OrderBy(m => m.StartTime)
    .ToListAsync();
```

**Index Used:** `IX_Meetings_StartTime_Status`

**Performance:**
- ✅ Index scan (ordered)
- ✅ Filter on Status
- ✅ No sorting needed

---

## ⚡ EF Core Optimization

### Use AsNoTracking for Read-Only Queries
```csharp
var tasks = await _context.Tasks
    .AsNoTracking() // 20-30% faster
    .Where(t => t.AssigneeId == userId)
    .ToListAsync();
```

### Use Projection to Select Only Needed Columns
```csharp
// ❌ Bad - loads entire entity
var tasks = await _context.Tasks.ToListAsync();

// ✅ Good - only loads needed columns
var taskDtos = await _context.Tasks
    .Select(t => new TaskDto 
    { 
        Id = t.Id, 
        Title = t.Title, 
        Status = t.Status 
    })
    .ToListAsync();
```

### Use Include Wisely
```csharp
// ❌ Bad - N+1 query problem
var tasks = await _context.Tasks.ToListAsync();
foreach (var task in tasks)
{
    var assignee = await _context.Users
        .FirstOrDefaultAsync(u => u.Id == task.AssigneeId);
}

// ✅ Good - single query with JOIN
var tasks = await _context.Tasks
    .Include(t => t.Assignee)
    .ToListAsync();
```

### Use Compiled Queries for Frequent Queries
```csharp
private static readonly Func<AppDbContext, Guid, Task<User?>> GetUserById =
    EF.CompileAsyncQuery((AppDbContext context, Guid id) =>
        context.Users.FirstOrDefault(u => u.Id == id));

// Usage
var user = await GetUserById(_context, userId);
```

---

## 🔗 Connection Pooling

### Configuration
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=WorkHub;Min Pool Size=10;Max Pool Size=100;Pooling=true;Connection Lifetime=300;"
  }
}
```

### Best Practices
- **Min Pool Size**: 10 (warm connections ready)
- **Max Pool Size**: 100 (adjust based on load)
- **Connection Lifetime**: 300 seconds (5 min rotation)
- **Pooling**: Always enabled

---

## 📈 Monitoring Queries

### Check Index Usage
```sql
SELECT 
    TableName = OBJECT_SCHEMA_NAME(i.object_id) + '.' + OBJECT_NAME(i.object_id),
    IndexName = i.name,
    Seeks = ius.user_seeks,
    Scans = ius.user_scans,
    Lookups = ius.user_lookups,
    Updates = ius.user_updates
FROM sys.indexes i
LEFT JOIN sys.dm_db_index_usage_stats ius 
    ON i.object_id = ius.object_id AND i.index_id = ius.index_id
WHERE i.name IS NOT NULL
ORDER BY (ius.user_seeks + ius.user_scans + ius.user_lookups) DESC;
```

### Find Missing Indexes
```sql
SELECT 
    DatabaseName = DB_NAME(mid.database_id),
    TableName = OBJECT_SCHEMA_NAME(mid.object_id) + '.' + OBJECT_NAME(mid.object_id),
    ImpactPercent = migs.avg_user_impact,
    EqualityColumns = mid.equality_columns,
    InequalityColumns = mid.inequality_columns,
    IncludedColumns = mid.included_columns
FROM sys.dm_db_missing_index_details mid
JOIN sys.dm_db_missing_index_groups mig ON mid.index_handle = mig.index_handle
JOIN sys.dm_db_missing_index_group_stats migs ON mig.index_group_handle = migs.group_handle
WHERE mid.database_id = DB_ID()
  AND migs.avg_user_impact > 50
ORDER BY migs.avg_user_impact DESC;
```

---

## 🎯 Performance Targets

| Metric | Target | Status |
|--------|--------|--------|
| Average query time | <50ms | 🟡 |
| 95th percentile | <200ms | 🟡 |
| Index hit ratio | >95% | 🟡 |
| Cache hit ratio | >80% | 🟢 |
| Concurrent queries | 100+ | 🟡 |

---

# Part 4: Implementation Status

## 📋 Modules Summary

| # | Module | Schema | Aggregate Roots | Endpoints | Status |
|---|--------|--------|-----------------|-----------|--------|
| 1 | **Auth** | `auth` | RefreshToken | 8 | ✅ Complete |
| 2 | **Users** | `users` | User | 10 | ✅ Complete |
| 3 | **Organization** | `organization` | Organization | 15 | ✅ Complete |
| 4 | **Teams** | `teams` | Team | 12 | ✅ Complete |
| 5 | **Tasks** | `tasks` | Task | 26 | ✅ Complete |
| 6 | **Calendar** | `calendar` | CalendarEvent | 13 | ✅ Complete |
| 7 | **Meetings** | `meetings` | Meeting | 20 | ✅ Complete |
| 8 | **Chat** | `chat` | ChatRoom, Message | 18 | ✅ Complete |
| 9 | **Notifications** | `notifications` | Notification | 11 | ✅ Complete |
| 10 | **FileStorage** | `filestorage` | FileMetadata | 11 | ✅ Complete |
| 11 | **AuditLog** | `auditlog` | AuditLogEntry | 5 | ✅ Complete |
| | **TOTAL** | | | **149** | **✅ 100%** |

---

## 🌐 Complete API Reference

### Auth Module
**Base Route:** `/api/v1/auth`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | ❌ |
| POST | `/login` | User login | ❌ |
| POST | `/verify-email` | Verify email | ❌ |
| POST | `/refresh` | Refresh token | ❌ |
| PUT | `/change-password` | Change password | ✅ |
| POST | `/logout` | User logout | ✅ |
| POST | `/forgot-password` | Request reset | ❌ |
| POST | `/reset-password` | Reset password | ❌ |

### Users Module  
**Base Route:** `/api/v1/users`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/me` | Get current user profile | ✅ |
| GET | `/{id}` | Get user by ID | ✅ |
| PUT | `/{id}/profile` | Update profile | ✅ |
| GET | `/search` | Search users | ✅ |
| PUT | `/preferences` | Update preferences | ✅ |
| GET | `/{id}/preferences` | Get user preferences | ✅ |
| PUT | `/{id}/activate` | Activate user (Admin) | ✅ |
| DELETE | `/{id}` | Deactivate user | ✅ |
| PUT | `/{id}/suspend` | Suspend user (Admin) | ✅ |
| GET | `/` | List users (paginated) | ✅ |

### Organization Module
**Base Route:** `/api/v1/organizations`

**15 endpoints** - Create, manage, invite members, transfer ownership, get statistics

### Teams Module
**Base Route:** `/api/v1/teams`

**12 endpoints** - Create, manage, add/remove members, get statistics

### Tasks Module
**Base Route:** `/api/v1/tasks`

**26 endpoints** - CRUD, assign, status updates, comments, checklist, reminders, attachments

### Calendar Module
**Base Route:** `/api/v1/calendar`

**13 endpoints** - Events CRUD, attendees, RSVP, conflict check, availability, leave

### Meetings Module
**Base Route:** `/api/v1/meetings`

**20 endpoints** - CRUD, reschedule, attendees, agenda, minutes, notes

### Chat Module
**Base Route:** `/api/v1/chat`

**18 endpoints** - Rooms, messages, reactions, search, read status, user presence

### Notifications Module
**Base Route:** `/api/v1/notifications`

**11 endpoints** - List, send, read, delete, settings, stream (SSE)

### FileStorage Module
**Base Route:** `/api/v1/files`

**11 endpoints** - Upload (50MB max), download, metadata, delete, share, statistics

### AuditLog Module
**Base Route:** `/api/v1/audit`

**5 endpoints** - Log actions, entity history, user activity, search, export

---

## 👥 Roles & Permissions

### System Roles

| Role | Scope |
|------|-------|
| Guest | Auth endpoints only |
| Authenticated User | Personal + joined orgs |
| Org Owner | Full org control |
| Org Admin | Manage members, teams |
| Org Member | Read-only org access |
| Team Lead | Full team control |
| Team Member | Team tasks, chat |
| System Admin | Audit, user management |

### Operations by Role

| Operation | Guest | User | Org Member | Org Admin | Org Owner |
|-----------|-------|------|------------|-----------|-----------|
| Register/Login | ✓ | - | - | - | - |
| View Profile | - | ✓ | ✓ | ✓ | ✓ |
| Create Org | - | ✓ | - | - | - |
| Add Org Member | - | - | - | ✓ | ✓ |
| Archive Org | - | - | - | - | ✓ |
| Create Team | - | - | - | ✓ | ✓ |
| Create Task | - | - | ✓ | ✓ | ✓ |

---

## 🔄 SignalR Real-Time Hubs

| Hub | Route | Purpose |
|-----|-------|---------|
| ChatHub | `/hubs/chat` | Real-time messaging |
| NotificationHub | `/hubs/notifications` | Push notifications |

---

## 📊 Statistics

| Category | Count |
|----------|-------|
| Total Modules | 11 |
| Implemented Endpoints | 149 |
| SignalR Hubs | 2 |
| Database Indexes | 30 |
| Background Services | 4 |

---

**Last Updated:** March 2026  
**Version:** 3.2.1  
**Status:** ✅ Production Ready
