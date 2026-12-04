---
title: Livingdocs Server Config
description: Everything you need to know about setting up your Livingdocs server.
linkTitle: Server Config
icon: cog
weight: 2
menus:
  customising:
    weight: 2
---

## Configuration Object

```js
{
  "customerId": "{{< a href="#customer" title="<customerId config>">}}",

  "logs": "{{< a href="#logging" title="<logging config>">}}",

  "roles": "{{< a href="#roles" title="<roles config>">}}",

  // services
  "httpServer": "{{< a href="#http-server" title="<http server config>" >}}",
  "editor": "{{< a href="#editor" title="<editor config>">}}",
  "db": "{{< a href="#postgres-database" title="<postgres database config>">}}",
  "redis": "{{< a href="#redis-database" title="<redis database config>">}}",

  "import": "{{< a href="#import-jobs" title="<import config>">}}",
  "documentMigration": "{{< a href="#document-migration" title="<document migration config>">}}",

  "auth": "{{< a href="#authentication" title="<authentication config>">}}",
  "emails": "{{< a href="#user-management-emails" title="<user management emails>">}}",

  "designLoader": "{{< a href="#design-loader" title="<design loader config>">}}",
  // {{< removed-in "release-2026-11" >}}
  "designs": "{{< a href="#designs" title="<designs config>">}}",

  "documents": "{{< a href="#documents" title="<document feature config>">}}",
  "mediaLibrary": "{{< a href="#media-library" title="<media library config>">}}",
  "documentLists": "{{< a href="#document-lists" title="<document list feature config>">}}",

  "projectConfigs": "{{< a href="#project-configs" title="<project-config config>">}}"

  // Configure the elasticsearch behavior
  "search": "{{< a href="#search" title="<search config>">}}",
  "elasticIndex": "{{< a href="#custom-elasticsearch-index" title="<elasticIndex config>">}}",

  // Interactions between server, editor and users
  "realtime": "{{< a href="#realtime" title="<realtime config>">}}",
  "pusher": "{{< a href="#pusher" title="<pusher config>">}}",
  "pushNotifications": "{{< a href="#push-notifications" title="<push notification config>">}}",
  "preview": "{{< a href="#custom-previews" title="<preview config>">}}",
  "integrations": "{{< a href="#integrations" title="<integrations config>">}}",
  "notifications": "{{< a href="#notifications" title="<notifications config>">}}",

  // routing feature
  "routing": "{{< a href="#routing" title="<routing config>">}}",
  "kv": "{{< a href="#routing" title="<routing storage config>">}}"

  // plugins
  "metadataPlugins": "{{< a href="#metadata-plugins" title="<metadata plugins config>">}}"
}
```

## Customer

The `customerId` property is a string which is used to identify the server. It will typically be the same across all of your environments, but if you use multiple Livingdocs servers for different projects you should give them different `customerId` values.

```js
customerId: 'daily-planet'
```

## Roles

[More info about roles]({{< ref "/customising/server/roles" >}})

```js
roles: ['write', 'worker'] // default: ['write', 'worker']
```

## Logging

[More info about logging]({{< ref "/customising/advanced/logging" >}})

```js
logs: {
  enabled: true, // default: true

  // possible log levels: 'error', 'warn', 'info', 'debug', 'trace'
  level: 'warn',

  // use `true` for development to have a formatted output
  pretty: false,

  // enable http request logs
  // (requests logs always have a log level of 'info' and will be logged
  // regardless of the configured log level)
  logRequests: true,

  // Pass custom pino formatters (these are ignored when: `pretty: true`)
  // Pino Documentation: https://github.com/pinojs/pino/blob/master/docs/api.md#formatters-object
  formatters: {

    // This example will log levels as strings instead of the default numbers
    level(label, level) {
      return { level: label };
    },
  },
}
```

## Services

#### HTTP Server

```js
httpServer: {
  // The http listen address
  // In case ipv6 is disabled on the host, you should use `0.0.0.0`
  host: '::',
  port: 9090,
  maxRequestBodySize: '500kb',
  xForwardedForTrustIps: 'loopback,uniquelocal,172.17.0.0/24',

  // Time to wait for http headers. Must be higher than the keepalive timeout.
  headersTimeout: '60s',
  // Total request/response timeout
  requestTimeout: '1h',
  // Idle socket timeout for connections
  socketTimeout: '5m',
  // http keepalive timeout (Node.js default is 5s)
  // in cloud setups or kubernetes this should get increased
  // above to the loadbalancers idle timeout for connections
  keepAliveTimeout: '5s',

  // Enable gzip compression for all responses, usually you want to do this in the loadbalancer instead
  useGzipCompression: false,

  // Serve the json formatted using
  // two spaces if set to true
  prettyJsonStringify: false,

  // Enable stack traces in error responses
  // Default: true if the env variable ENVIRONMENT incudes dev/test, false otherwise
  showStackTraces: false,

  // Allow cross-origin requests from the editor (see the note below)
  cors: {
    enabled: false,
    // Only applies when enabled. Origins allowed to make cross-origin requests.
    // If omitted, all origins are allowed.
    allowlist: ['https://editor.example.com']
  },

  // Optionally, instead of host and port,
  // you can use a unix socket path
  // path: '/path/to/unix.socket

  // If this config is present,
  // an https server will be started.
  // The options are passed as `https.createServer(opts)`
  https: {key, cert}
}
```

Instead of enabling CORS, prefer serving the server on the same domain as the editor, as described in [Hosting Livingdocs]({{< ref "/operations/self-hosting.md" >}}).

#### Editor

```js
editor: {
  // configure the Editor Host. This is used for password reset & login urls.
  public_host: 'http://localhost:9000',
  autoSaveInterval: 3 // This defines how often the editor auto saves in seconds
}
```

#### Postgres Database

```js
db: {
  connectionString: 'postgres://postgres:password@localhost:5432?max=20',
  ssl: {
    rejectUnauthorized: false,
    ca: '-----BEGIN CERTIFICATE-----....',
    key: '-----BEGIN PRIVATE KEY-----...',
    cert: '-----BEGIN CERTIFICATE-----....',
  }
}
// or
db: {
  host: 'localhost',
  port: '5432',
  user: 'postgres',
  database: 'li_local',
  // Postgres pool size per process
  // We have two pools to prevent deadlocks.
  // One for transactions and another for statements without transaction.
  // The pool size here defines the size for both pools.
  // Therefore with a value of 20, there will be at maximum 40 connections per process.
  poolMax: 20,
  ssl: false
  // migrate user: Used to run database migrations
  // Gets created automatically with `livingdocs-server database create`
  migrate: {
    username: 'li_test_owner',
    password: 'something2'
  },

  // Superuser that has permissions to create the users above
  setup: {
    username: 'postgres',
    password: 'something3',
    writeRole: `role_database_write`,
    readRole: `role_database_read`
  }
}
```

To not create too many connections against Postgres, we suggest to use a connection pooler running using `transaction` mode.

Amazon, Google Cloud and other hosters also offer solutions for that.

Self-hosted solutions could use [pgbouncer](https://www.pgbouncer.org/) or [odyssey](https://github.com/yandex/odyssey). We have Docker images for them in our Docker registry.
https://github.com/livingdocsIO/docker#livingdocsodyssey

#### Redis Database

Livingdocs uses Redis (or [Valkey](https://valkey.io/), which is a supported drop-in alternative) for background job processing.

```js
redis: {
  // All keys in redis will be prefixed by this value
  // This can be used to prevent tests from interfering with regular usage
  prefix: 'li:develop',

  // Configure a specific redis primary, defaults to 'localhost'
  host: 'redis',
  port: 6379,
  db: 0,  // {default: 0}

  // Or configure {{< a title="redis sentinel" href="https://redis.io/topics/sentinel" >}}
  masterName: 'livingdocs-develop',
  sentinels: [
    {host: 'sentinel1', port: 26379},
    {host: 'sentinel2', port: 26379}
  ],

  // Optional username and password
  // This will also be used for the sentinel authorization.
  username: 'string',
  password: 'string',

  // If redis is configured to support tls,
  // the `tls` object must be defined and point to
  // the certificate authority and optionally
  // to a certifcate for client side authorization.
  // Please check out the supported {{< a title="TLS Connect Options" href="https://nodejs.org/api/tls.html#tlscreatesecurecontextoptions" >}}.
  tls: {
    ca: require.resolve('./path/to/ca.cert')
  }
}
```

## Features

### Authentication

```js
auth: {
  // {{< deprecated-in "release-2021-11" >}}. Please use 'accessTokenSigningKeys' instead
  accessTokenSecret: 'GpA^xLH5$qLzWcqEvZmE3imYwVf68kXa1JR5rP*NFRUyRPQRtbVwWk3bHusD',

  // The secret used to sign JWT tokens
  accessTokenSigningKeys: [
    {"crv":"Ed25519","d":"fake-private-key","x":"fake-x","kty":"OKP","kid":"211027-fmJi","alg":"EdDSA","use":"sig"}
  ],

  // Editor sessions, must satisfy tokenTimeout <= idleTimeout <= absoluteTimeout
  session: {
    // Lifetime of a session token, renewed automatically (at most '24h')
    tokenTimeout: '15m',
    // After which time without activity a user needs to log in again
    idleTimeout: '2d',
    // After which time a user needs to log in again
    absoluteTimeout: '6d'
  },

  // How long a password reset link should be valid
  passwordResetTtl: '6h',

  // How long an email confirmation link should be valid
  accountConfirmationTtl: '3d',

  // Declares authentication strategies in livingdocs
  // Please see the connections.local configuration below
  connections: "{{< a href="#authconnectionslocal" title="<connections>">}}"
}
```

#### `auth.accessTokenSecret`

{{< deprecated-in "release-2021-11" >}}. Please use `auth.accessTokenSigningKeys` instead.

The `accessTokenSecret` config was used to sign the JWT tokens together with the HMAC-based `HS256` algorithm.
This setup got replaced with a more standardized one, which supports most signing algorithms and also key rotation.

#### `auth.accessTokenSigningKeys`

Livingdocs uses JWT tokens for client (browser and public api) authorization.
The `accessTokenSigningKeys` configuration defines the signing and verification keys for the tokens.

To generate a new token signing key, execute the following command:
`livingdocs-server key-generate sig`

Or convert an existing `auth.accessTokenSecret` value:
`livingdocs-server key-generate convert-hs256 '<your-existing-secret>'`

And then configure the json web key in the array.
Please use different keys for all of your environments.

```patch
  auth: {
+    accessTokenSigningKeys: [{"kty":"oct","k":"c29tZS1zZWNyZXQtZm9yLWhtYWMyNTYtdG9rZW4tc2lnbmluZw","kid":"","alg":"HS256","use":"sig"}]
}
```

Any of the following signing algorithms are supported:

Symmetric Algorithms:

- `HS256`, `HS384`, `HS512`

Asymmetric Algorithms:

- `EdDSA` (preferred)
- `ES256`, `ES384`, `ES512`
- `PS256`, `PS384`, `PS512`
- `RS256`, `RS384`, `RS512`

The preferred signing algorithm is `EdDSA`, which is an asymmetric one.
The main benefit of an asymmetric algorithm is that you could use our tokens in some of your own applications running as separate processes.
That process can then be configured with just the public key to verify Livingdocs access tokens.
This allows several processes to consume our api client tokens without contacting our server instance for verification. But this is only meant for internal usage at companies. Don't send the tokens to third parties!

A json web key set of the configured keys is exposed on `http://localhost:9090/.well-known/jwks.json`.

#### `auth.connections.local`

Represents the default email/password authentication strategy.

- `defaultLoginDomain` Allows to omit the email suffix
  (e.g '@gmail.com') during login
- `deniedPasswords` Array of regexes that are used in the strong passwords
  feature. If the regex matches the password cannot be used.

```js
auth: {
  ...,
  connections: {
    local: {
      label: 'Password',
      enabled: true,
      loginEnabled: true,
      strategy: 'li-authentication-local',
      config: {
        defaultLoginDomain: 'livingdocs.io',
        passwordResetUrl: '/reset#code={{code}}',
        // You can reject certain passwords using a list of regexes
        deniedPasswords: [
          'upfront',
          'livingd[o0][cg]s',
          'lukas',
          'nzz',
          // Reject email addresses as passwords
          '@[a-z]{2,6}\\.[chomteinf]{2,4}(.au)?$'
        ]
      }
    }
  }
}
```

### Import Jobs

```js
import: {
  // Enables the consumer import job hook when set to `true`
  // To be modified in read-only server instances
  // Can also be modified removing `['worker']` role, which disables consumers
  enableConsumers: true,

  // By default the livingdocs server automatically creates incremental document ids.
  // If you want to import documents from an existing system, you can set this config
  // to allow custom document ids below the threshold.
  // Please consult {{< a ref="/guides/setup/import-legacy-system-documents" title="the guide" >}} for more details.
  allowCustomIdsBelow: 10000,

  // Defines limits and properties for job imports
  jobs: {
    batchSize: 1000,
    maxRetries: 10,
    concurrency: 10
  },
  // In the public API "POST api/{{< api-version >}}/import/documents" one can pass a Webhook URI to notify the importing system when the import job is done
  // Default is a POST request to the importing system
  // With transformWebhookRequest, you can influence change that request sent to the importing system
  transformWebhookRequest ({method, url, headers}) {
    if (url.startsWith('https://some-api.com/')) {
      headers['Authorization'] = 'Bearer sometoken'
    }
    return {method, url, headers}
  }
}
```

### Document Migration

```js
documentMigration: {
  // Enables the consumer document migration hook when set to `true`
  // To be modified in read-only server instances
  // Can also be modified removing `['worker']` role, which disables consumers
  enableConsumers: true,
  // Defines scheduler limits for document migration
  scheduler: {
    batchSize: 100,
    maxRetries: 1,
    concurrency: 2
  }
}
```

### User Management Emails

```js
emails: {
  transports: {
    awsEmailSender: {
      from: 'Livingdocs <noreply@livingdocs.io>',
      // You can use any nodemailer module to send emails
      // The configuration below gets passed to this module
      // See https://nodemailer.com/
      module: 'nodemailer-ses-transport',
      // for more options see the aws client config object:
      // https://docs.aws.amazon.com/AWSJavaScriptSDK/latest/AWS/Config.html
      config: {
        accessKeyId: 'yourAccessKeyId',
        secretAccessKey: 'yourSecretAccessKey',
        region: 'eu-west-1',
        httpOptions: {proxy: process.env.HTTP_PROXY}
      }
    }
  },
  templates: {
    userCreated: {
      transport: 'default',
      subject: 'Welcome at Livingdocs',
      htmlTemplatePath: require.resolve('@livingdocs/server/plugins/email-templates/user_created.html'),
      attachments: {
        cid: 'logo',
        filename: 'logo.png',
        path: require.resolve('@livingdocs/server/plugins/email-templates/logo.png')
      }
    },
    passwordReset: {
      transport: 'awsEmailSender',
      subject: 'Password reset',
      htmlTemplatePath: require.resolve('@livingdocs/server/plugins/email-templates/password_reset.html'),

      // # or
      // textTemplate: 'Reset password for <%= user.name %>'
      // htmlTemplate: 'Reset password for <%= user.name %>'

      attachments: {
        cid: 'logo',
        filename: 'logo.png',
        path: require.resolve('@livingdocs/server/plugins/email-templates/logo.png')
      }
    }
  }
}
```

#### New Login Device Detection

In case you want to activate abuse detection through login device comparison, please configure:

```js
auth: {
  connections: {
    local: {
      sendNotificationIfNewDevice: true
    }
  }
}
```

After activating the feature, you have to also configure the email content that is sent:

```js
emails: {
  templates: {
    newLoginDevice: {
      transport: 'default',
      subject: 'New device login detected',
      htmlTemplatePath: require.resolve('@livingdocs/server/plugins/email-templates/new_login_device.html'),
      attachments: [{
        cid: 'logo',
        filename: 'logo.png',
        path: require.resolve('@livingdocs/server/plugins/email-templates/logo.png')
      }]
    }
  }
}
```

Note: We compare the previously used device (Platform, OS, Browser) with the one that is used to login. In case the check fails,
we then send out this email. The email contains information about the device that was used to login and a revokation link to
prevent access for the possibly abusing actor.

In case you want to adjust the email template, head over to the original file `@livingdocs/server/plugins/email-templates/new_login_device.html`
and copy it's content into your target file which you then can adapt to your needs.

### Design Loader

The design loader resolves the design of a document: the [embedded design]({{< ref "/guides/documents/document-design/embedded-design" >}}) of a project, in every version stored in the project config history.

```js
designLoader: {
  cacheSize: 100, // optional, defaults to 20
  cacheMaxAge: 3600000 // optional, maximum age of a cached design in milliseconds
}
```

`hostedDesigns`, `localDesigns`, `designRepository` and `publicAssetsUrl` {{< removed-in "release-2026-11" >}} loaded referenced designs from a URL, a local file or another Livingdocs server. The server does not start while one of them is set.

#### Designs

{{< removed-in "release-2026-11" block >}}

Configure the Livingdocs Design Server, which hosted referenced designs. The server does not start while `designs` is set. When a design is uploaded the assets
are moved to the [storage configured]({{< ref "/customising/server-configuration/storage" >}}) here.

```js
designs: {
  assets: {
    cache_expiration: 31536000,
    publicUrl: 'http://livingdocs-designs-dev.s3.amazonaws.com',
    // {{< a ref="/customising/server-configuration/storage" title="Storage Configuration" >}}
    storage: {
      strategy: 's3',
      prefix: 'images/' // optional, the storage key will be prefixed
      config: {
        bucket: 'livingdocs-designs-dev',
        region: 'eu-west-1',
        accessKeyId: '*****',
        secretAccessKey: '*****'
      }
    }
  }
}
```

#### Documents

```js
documents: {
  // Enables the publish control consumers
  // To be modified in read-only server instances
  // Can also be modified removing `['worker']` role, which disables consumers
  enableConsumers: true,
  selectedImageService: 'imgix',
  imageServices: {
    imgix: {} // imageService specific configuration
  },
  paginationFindConfig: {
    default: 50, // default is the batch size
    limit: 100 // limit is the max
  },
  history: {
    anonymizeAfter: '30 days'
  },
  realtimeUpdates: {
    pollingEnabled: true, // Default: true (since {{< release "release-2025-01" >}})
    pollingInterval: '1m',
    websocketsEnabled: true, // Default: true (since {{< release "release-2025-01" >}})
    websocketsThrottling: '5s'
  }
}
```

See [image service configuration]({{< ref "/guides/media-library/image-services.md" >}}) for more information.

The `paginationFindConfig` allows you to set how many documents you can see on the documents dashboard.
Defaults to max. 100 documents.

The `enableConsumers` is the configuration used to enable/disable the publish control consumers. By default, they it will be enabled in server instances that define `roles: ['worker']` in server configuration.

The `history.anonymizeAfter` setting is used to remove the traceability of certain persons work after a given amount of time. This requirement comes typically from the workers council that don't want that it is possible to trace back who did what over a long period of time. Technically, after the given time, no `user_id` is sent along with revision entities anymore and they are marked as "anonymized" in the UI. The time is a "milliseconds" string, meaning that you can type things like '30 days' or '5 minutes'.

#### Realtime Updates

The properties within `realtimeUpdates` control the behaviour of table dashboard updates, and, since {{< release "release-2023-11" >}}, teaser updates as well.

Documents displayed on a table dashboard will automatically update when they have been modified by another user, and a refresh button will be displayed when there are new results available. You can lower the polling interval for more regular updates, but this will increase the load on your server and databases due to more frequent requests from clients.

The `realtimeUpdates` object has individual controls for updating the editor using polling and/or websockets. Both methods can be used in parallel.

The `websocketsEnabled` property is primarily used for updating table dashboards, but instead of polling once per minute it listens to document update events and applies the changes in real-time. There is throttling in place to prevent a client from making too many requests (default: 5 seconds), and a jitter is applied to spread the server load of multiple connected clients (set to half of `websocketsThrottling`). Along with handling dashboard updates, the `websocketsEnabled` property is also used to control teaser updates while a user edits a document. If there is a teaser list in the document then all teasers will be reloaded for every publish or unpublish event within the project. If there are only document teasers in the document then we only refresh the teasers if the specific document references are published or unpublished.

The `pollingEnabled` property can be used as a backup if users report problems with the websocket connection. By default it performs the same checks as `websocketsEnabled`, but it is only run once per minute. `pollingEnabled` is not used for reloading teasers.

If you are running the Livingdocs server locally using HTTPS with a self-signed certificate then you will need to start the editor with `NODE_TLS_REJECT_UNAUTHORIZED=0` to establish the websocket connection. This could either prefix the npm start script, be set or exported in the terminal, be added before the start command executed in the terminal, or defined in the runtime code by modifying `process.env`. Please be aware that this is for local development only and should not be needed or used in production. You should see the following warning displayed when node starts if it was applied correctly:

```
Warning: Setting the NODE_TLS_REJECT_UNAUTHORIZED environment variable to '0' makes TLS connections and HTTPS requests insecure by disabling certificate verification.
```

### Document Lists

```js
 documentLists: {
    paginationConfig: {
      default: 300, // default is the batch size
      limit: 1000 // limit is the max.
    }
  }
```

The `paginationConfig` allows you to set how many documents you can see on the lists dashboard.
Defaults to max. 1000 documents.

### Project Configs

Get more information about the `Project Config` [here]({{< ref "/reference/project-config" >}})

The `secretEncryptionKeys` config is required if you want to use secrets in the project config, e.g. the secret key for imatrics.
Since we never exchange the project config secrets between parties, synchronous encryption methods are good enough.
More information on secret use can be found at [Project secrets page]({{< ref "../../../guides/setup/project-secrets" >}}).

```js
secretEncryptionKeys: [
  // Encryption key used for encryption
  {
    kty: 'oct',
    k: '7U6k5S_HXSujMpr2u7YjRkZLQO6LUK2vFYFHVbfNJ_g',
    kid: '220824-xmBI',
    alg: 'dir',
    enc: 'A256GCM',
    use: 'enc'
  },
  // Encryption keys used for decryption only, to support key rotations
  {
    kty: 'oct',
    k: 'XY4J0qe3fkI_XrWsfKNVUl7paxltR-_KuYdS2XFmqRI',
    kid: '220824-DDS1',
    alg: 'dir',
    enc: 'A256GCM',
    use: 'enc'
  },
  {
    kty: 'oct',
    k: 'abBKmiI624FWw1B0yevJEI6AowC4AqDQbLkZx_pSmVM',
    kid: '220824-aiiA',
    alg: 'dir',
    enc: 'A256GCM',
    use: 'enc'
  }
]
```

### Routing

```js
routing: {
  enabled: false,
  indexing: {
    // Enables routing indexer
    // To be modified in read-only server instances
    // Can also be modified removing `['worker']` role, which disables indexer from routing API
    enabled: true,
    debug_routes: false,
    // number of publication events to process in each batch
    batch_size: 50000, // (default: 50000)
    // routes cache update interval
    watch_interval: 1000 // (default: 1000)
  },
  redis: {
    master_check_interval: 5000 // (default: 5000) how often do we check if we're the master
  }
},
// Routes indexer
kv: {
  enabled: true,
  levelUpAdapter: 'redisdown', // (default: memdown)
  redis: {
    prefix: 'li:r',
    host: process.env.redis__host,
    port: process.env.redis__port || 6379,
    db: 0, // {default: 0}
    sentinels: process.env.redis_sentinels && JSON.parse(process.env.redis_sentinels),
    masterName: process.env.redis_masterName
  }
}
```

Note: only use routing in production with redis. Memdown is only for tests or local development.

### Search

Configure the Elasticsearch instance used by the search feature.

```js
search: {
  // For more details about the configuration,
  // please consult the elasticsearch client documentation. https://www.elastic.co/guide/en/elasticsearch/client/javascript-api/current/basic-config.html
  elasticsearchClient: {
    // Configures the elasticsearch search cluster
    node: 'http://localhost:9200'
    // AWS Credentials support for OpenSearch
    // You can configure any AWS Credentials provider supported by the AWS SDK credentials-provider-node
    // configuration provided: https://www.npmjs.com/package/@aws-sdk/credential-provider-node#supported-configuration
    // Please make sure to always define aws object, even if you don't use AWS credentials
    aws: {
      accessKeyId: '*****',
      secretAccessKey: '*****',
      region: 'eu-central-1'
    }
  }

  articleDocumentIndex: 'li-local-documents',
  numberOfReplicas: 1,
  apiVersion: '8.4.3', // optional, defaults to the elasticsearch version, falls back to '8.4.3'
  log: null, // use 'trace' to debug the search feature (warning: very verbose)

  // The metadata mapping determines which metadata fields will be indexed
  // in elasticsearch. This can then be used to e.g. create search filters
  // based on metadata.
  // {{< removed-in "release-2026-07" >}}
  metadataMapping: require.resolve('../some/path/metadata/es_metadata_mapping'),

  // your optional custom elasticsearch search function
  queryBuilderPlugin: require.resolve('./path/to/your-own-search-function')
}
```

When configuring OpenSearch credentials you can use the `aws` object to configure AWS credentials.
Please make sure to always define the `aws` object, even if you don't use AWS `accessKeyId` and `secretAccessKey`, since we use this config to determine if we should use AWS connection or Elasticsearch connection.

For local development:

- using AWS IAM Roles you can define a token with `accessKeyId` and `secretAccessKey` in the `aws` object
- using local AWS Profile credentials can be used when connecting to remote Opensearch/Kibana
  With the configuration below:

```js
search: {
  elasticsearchClient: {
    aws: {
      region: 'eu-central-1'
    }
  }
}
```

For production environments:

- using AWS IAM Roles you can define a token with `accessKeyId` and `secretAccessKey` in the `aws` object
- when running the Livingdocs Server in EKS, use the [IAM Roles for Service Accounts](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html) feature to assign the required permissions to the Livingdocs Server pod.
- when running the Livingdocs Server in ECS/Fargate, use the [IAM Roles for Tasks](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html) feature to assign the required permissions to the Livingdocs Server task.
  With the configuration below:

```js
search: {
  elasticsearchClient: {
    aws: {
      region: 'eu-central-1'
    }
  }
}
```

#### queryBuilderPlugin

`queryBuilderPlugin` is the path to your custom Elasticsearch query.

If you know Elasticsearch, it's simple to define your own [search request body](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-request-body.html) function.
The simplest possible query function looks like this:

```js
// reference this file with the 'queryBuilderPlugin' property in your server config

// @param {String} searchQuery 'hello world'
// @returns {Object} Elasticsearch body.query
module.exports = function (searchQuery) {
  return {
    match: {'document.title': searchQuery}
  }
}
```

For inspiration, you can also check out our [current default document search function]({{< ref "/customising/advanced/search-customisation" >}}).

### Custom Elasticsearch Index

Integrate custom Elasticsearch indexes. If you want to know more (with all possible options), look into the [guide]({{< ref "guides/search/custom-index.md" >}}).

```js
// conf/environments/local.js
elasticIndex: {
  // Enables background ElasticSearch indexers
  // To be modified in read-only server instances
  // Can also be modified removing `['worker']` role, which disables consumers
  enableConsumers: true

  // If this option is configured, the custom indexes and publication index name will be prefixed.
  // We advise to configure this in case you don't use credentials per environment (dev/stage/prod).
  // The indexes are created with the following pattern: `${indexNamePrefix}-${index.handle}-index`
  indexNamePrefix: 'your-company-local',

  // By default content is indexed using a german analyzer and language specific fields are not enabled.
  // Please configure the indexSettings for improved search accuracy and exact word matching.
  indexSettings: {
    // Enable language agnostic indexing and exact phrase matching using quoted search terms.
    // Once enabled, the document language is inferred
    //   - by either a {{< a title="li-language" ref="/reference/document/metadata/plugins/li-language.md" >}} metadata property on a document
    //   - or as fallback using the {{< a title="settings.languages.defaultLanguage" ref="/reference/project-config/settings.md#defaultLanguage" >}} ProjectConfig property
    useLanguageSpecificFields: true,

    // Configure German compound word decomposition for better search results.
    // Breaks up compound words using a dictionary and hyphenation patterns.
    // When changing this config, the elasticsearch index needs to be recreated completely.
    // Note: `useLanguageSpecificFields` must also be enabled when `germanDecompounder` is configured.
    //
    // Attention:
    //   The config files need to be deployed in the config directory
    //   of the Elasticsearch Instance, not within the Livingdocs server directory.
    germanDecompounder: {
      enabled: true,
      // Path to the German decompounder dictionary
      dictionary: 'decompounder/dictionary-de.txt',
      // Path to the German hyphenation patterns file
      hyphenation: 'decompounder/de_DR.xml'
    }
  },

  // The concurrency defines how many requests the livingdocs-server is doing
  // in parallel on every single process
  concurrency: 2,

  // The batchSize defines how many documents/entries should be
  // aggregated into a single elasticsearch /_bulk request
  batchSize: 100,

  // {{< deprecated-in "release-2026-11" >}}. Will be removed in release-2027-05.
  // Defines the maximum CPU threshold of the Elasticsearch cluster that pauses
  // the indexing once it's exceeded. Defaults to 0, which turns the check off.
  maxCpu: 0,

  // To support multi cluster indexing, you can declare multiple clusters.
  // By default we index into the cluster defined in `search.host` or `search.elasticsearchClient`.
  // Consult {{< ref "/guides/search/multi-cluster-indexing" >}} for more details.
  clusters: [
    {handle: 'default', node: 'https://elasticsearch:9200', useAsLivingdocsIndexTarget: true}
  ],

  // Custom indexes can be configured in case you want to
  // index documents with a custom structure and mapping.
  // Consult {{< ref "/guides/search/custom-index" >}} for more details.
  customIndexes: [
    {
      // used as identifier e.g. for the background indexing via CLI
      handle: 'my-custom-publication',

      // Reference to a file that contains a factory function to transform and index documents.
      // Please
      indexInitializationFile: require.resolve('../../app/search/my-custom-publication/init.js'),

      // You can disable a specific index by setting that flag to false
      enabled: true,

      // Overrides the elasticIndex.concurrency config for a specific index
      concurrency: 2,

      // Overrides the elasticIndex.batchSize config for a specific index
      batchSize: 5,

      // Declare an alias, so we can reindex in the background and switch it once finished
      // By default the index handle is used as alias. Use `false` to disable the alias creation.
      alias: 'my-custom-publication',

      // An object passed to the index bulk operations
      context: {projectHandle: 'your-project-handle', isPublished: true},

      //  To support multi cluster indexing, you can configure a target cluster by handle.
      // Consult {{< ref "/guides/search/multi-cluster-indexing" >}} for more details.
      clusters: ['default']
    }
  ]
},
```

### Realtime

Selects the provider for the realtime collaboration features of the editor, e.g. showing who is viewing a document, component locks and live updates of lists and dashboards.

```js
realtime: {
  // 'pusher' (default) or 'livingdocs'
  provider: 'pusher'
}
```

- `pusher` uses [Pusher](#pusher) and requires the `pusher` config.
- `livingdocs` is a drop-in replacement for Pusher that runs on the Livingdocs server. The editor connects to the `/realtime/channels` websocket of the server instances with the `write` role, and messages and presence are distributed between the instances using Redis. The `pusher` config is ignored and `li-pusher-authentication` is disabled.

When using the `livingdocs` provider:

- The load balancer in front of the server instances with the `write` role needs to accept websocket connections, as it does for the [realtime updates](#realtime-updates).
- Like with Pusher, the editor can send at most 10 client events per second per connection, each up to 10KB.
- Users of a server instance that stops without shutting down (e.g. a crash) are shown as present for up to 80 seconds.

### Pusher

Disabled by Default. Enable to show who is viewing a document in real time
and allow for collaboration features in the editor.

```js
pusher: {
  enabled: false,
  app_id: '108378',
  key: 'dda3c0ca58ed2f649ea8',
  secret: '*****',
  cluster: 'eu',
  proxy: process.env.HTTP_PROXY
}
```

{{< info >}}
Please ensure "Enable client events" is enabled on the App settings page of the [Pusher Dashboard](https://dashboard.pusher.com/).
{{< /info >}}

The `livingdocs` [realtime provider](#realtime) provides the same features without Pusher.

### Push Notifications

{{< warning >}}
`li-push-notifications` is deprecated and will be removed in `release-2026-09`. Please use the [`li-push-messages` metadata plugin]({{< ref "/reference/document/metadata/plugins/li-push-messages" >}}) instead.
{{</ warning >}}

Configuration examples for the different notification services.

Firebase:

```js
pushNotifications: {
  enabled: true,
  firebase: {
    serverKey: '*****',

    // Params sent with each message.
    //
    // Google Firebase Docs:
    // https://firebase.google.com/docs/cloud-messaging/http-server-ref
    notificationParams: {
      // high|normal, 'high' will send message immediately
      // https://firebase.google.com/docs/cloud-messaging/concept-options
      priority: 'high',

      // ringtone played when the message is received
      sound: 'sms_alert_input.caf', // other possible value: 'sms_alert_popcorn.caf'

      // The value of the badge on the home screen app icon.
      // If not specified, the badge is not changed.
      // If set to 0, the badge is removed.
      badge: '1'
    }
  }
}
```

Airship:

```js
pushNotifications: {
  enabled: true,
  airship: {
      apiUrl: 'https://go.urbanairship.com'
      apiAuthKeys: [
        {
          // must be base64 encoded '<App key>:<master secret key>'
          apiAuthKey: 'SECRET',

          // must match with the platform handle
          handle: 'li-website'
        }
      ],
      deepLinks: [
        {
          // must match with the platform handle
          handle: 'li-website',

          // {articleId} will be replaced with the id from the document
          urlTemplate: 'az://artikel/{articleId}',

          // fallback Url in case the deep link doesn't work
          fallbackUrl: 'https://livingdocs.io'
        }
      ],
    deviceTypes: ['android', 'ios']
  }
}
```

For push notifications to be enabled you also need to follow the steps in the [channel config setup]({{< ref "/reference/project-config/content-types.md#push-notifications">}})

### Media Library

The Media Library impacts editor in multiple ways:

- You can pick images, videos, and files from the library which have been previously uploaded
- You can see all the uploaded media and perform operations on them
- You can edit the Metadata of media in a dedicated view, which is accessible over an image
- You can enforce metadata on media before a user can upload them
- Customized indexing of metadata is supported

We support the following configs: `mediaLibrary.images` `mediaLibrary.videos` `mediaLibrary.files`.
Below you see a full mediaLibrary config (with default values).

```js
mediaLibrary: {
  // Enables {{< a ref="/guides/media-library/2025-behavior" title="an improved user experience and functionality" >}}
  use2025Behavior: true, // default false

  // Disables {{< a ref="/guides/media-library/2025-behavior/#disabling-image-editing" title="image editing" >}}
  // (colour corrections, rotation and redaction). Cropping stays available.
  disableImageEditing: true, // default false

  generateImageServiceUrlsOnRead: true, // default false

  // {{< a href="#fast-image-processing" title="Fast Image Processing">}}
  useFastProcessing: true, // default false. {{< added-in "release-2026-11" >}}

  // define behavior for images in Livingdocs (upload, upload processing, storage)
  images: {
    publicUrl: 'https://livingdocs-images-dev.s3.amazonaws.com', // base url of the storage
    // {{< a ref="/customising/server-configuration/storage" title="Storage Configuration" >}}
    storage: {
      strategy: 's3',
      prefix: 'images/' // optional, the storage key will be prefixed
      config: {
        bucket: 'livingdocs-images-development',
        region: 'eu-central-1',
        secretAccessKey: '****',
        accessKeyId: '****'
      }
    },
    // max upload values of Livingdocs API endpoints
    uploadRestrictions: {
      maxFileSize: '15mb',
    },
    // {{< a href="#temporary-directory" title="Temporary Directory">}}
    resizingDirectory: '/var/lib/livingdocs/images', // default os.tmpdir()
    // {{< a href="#image-processing-with-use2025behavior" title="Image Processing (use2025Behavior: true)">}}
    // Used when use2025Behavior is true — upload-time validation only; transformation happens on-demand.
    processing: {
      maxResolution: 24 * 1000 * 1000, // 24MP,  default 24 mega-pixels
      maxFrames: 1800, // default 1800
      maxTotalResolution: 200 * 1000 * 1000, // default 200 mega-pixels. {{< added-in "release-2026-11" >}}
      maxConcurrentProcesses: 20, // default 20
    }

    // {{< a href="#image-processing-legacy-use2025behavior-false" title="Image Processing (legacy, use2025Behavior: false)">}}
    // Used when use2025Behavior is false (default) — images are transformed and stored at upload time.
    // processing: {
    //   failOn: 'warning', // 'warning' | 'error' | 'truncated' | 'none'
    //   maxResolution: 24 * 1000 * 1000, // 24MP,  default 24 mega-pixels
    //   maxFrames: 1800, // default 1800
    //   maxTotalResolution: 200 * 1000 * 1000, // default 200 mega-pixels. {{< added-in "release-2026-11" >}}
    //   maxConcurrentProcesses: 20, // default 20
    //   lossy: {
    //     maxDimension: 6000, // default 6000
    //     quality: 80 // default 80
    //   },
    //   lossless: {
    //     maxDimension: 6000, // default 6000
    //   },
    //   convert: [
    //     {sourceFormat: 'jpeg', targetFormat: 'webp'}
    //   ]
    // }
  },

  // define behavior for videos in Livingdocs (upload, storage)
  videos: {
    // must be public accessible
    publicUrl: 'https://livingdocs-videos-development.s3.amazonaws.com',  // base url of the storage
    // {{< a ref="/customising/server-configuration/storage" title="Storage Configuration" >}}
    storage: {
      strategy: 's3',
      prefix: 'videos/', // optional, the storage key will be prefixed
      config: {
        // the videos must be public-read to be shown in the editor
        params: {ACL: 'public-read'},
        bucket: 'livingdocs-videos-development',
        region: 'eu-central-1',
        secretAccessKey: '****',
        accessKeyId: '****'
      }
    },
    // max upload values of Livingdocs API endpoints
    uploadRestrictions: {
      maxFileSize: '100mb'
    }
  },

  // define behavior for files in Livingdocs (upload, storage)
  files: {
    publicUrl: 'https://livingdocs-files-dev.s3.amazonaws.com',  // base url of the storage
    // {{< a ref="/customising/server-configuration/storage" title="Storage Configuration" >}}
    storage: {
      strategy: 's3',
      prefix: 'files/', // optional, the storage key will be prefixed
      config: {
        bucket: 'livingdocs-files-dev',
        region: 'eu-central-1',
        secretAccessKey: '****',
        accessKeyId: '****'
      }
    },
    // max upload values of Livingdocs API endpoints
    uploadRestrictions: {
      allowedMimeTypes: ['application/pdf'],
      maxFileSize: '100mb'
    }
  }

  // tells the media library dashboard how many images to show on one page
  paginationSize: 25,
}
```

#### Image Processing with `use2025Behavior`

When `mediaLibrary.use2025Behavior` is `true`, the `processing` block performs **upload-time validation only**. Images are stored in their original form; resizing and cropping happen on-demand when images are served via the [`/api/{{< api-version >}}/mediaLibrary/serve-image/:key`](/reference/public-api/media-library/#serve-image) endpoint. There is no upload-time transformation.

```js
mediaLibrary: {
  use2025Behavior: true,
  images: {
    processing: {
      maxResolution: 24 * 1000 * 1000,       // default 24 mega-pixels
      maxFrames: 1800,                       // default 1800
      maxTotalResolution: 200 * 1000 * 1000, // default 200 mega-pixels
      maxConcurrentProcesses: 20,            // default 20
    }
  }
}
```

- **`maxResolution`** (number, default `24_000_000`)
  Maximum pixel count of a single frame (width × height). Uploads exceeding this are rejected. Default is 24 megapixels (e.g. 6000 × 4000 px).

- **`maxFrames`** (number, default `1800`)
  Maximum number of frames allowed for **animated images** (GIF and animated WebP). Uploads exceeding this limit are rejected.
  The default of 1800 frames corresponds to approximately 90 seconds at 20 fps, or 60 seconds at 30 fps.

- **`maxTotalResolution`** (number, default `200_000_000`) {{< added-in "release-2026-11" >}}
  Maximum pixel count across all frames of an animated image (width × height × frames). Uploads exceeding this are rejected. A still image counts as one frame. See [Image Processing Memory](#image-processing-memory) before raising it.

- **`maxConcurrentProcesses`** (number, default `20`)
  Maximum number of uploads validated and written to storage in parallel. Uploads are not decoded with `use2025Behavior`, so this bounds disk and storage writes rather than memory.

#### Image Processing (legacy, `use2025Behavior: false`)

When `mediaLibrary.use2025Behavior` is `false` (the default), the `processing` block controls both **upload-time validation** and **upload-time transformation**. Images are resized, converted, and stored in their final form during upload.

```js
mediaLibrary: {
  images: {
    processing: {
      failOn: 'warning',                     // 'warning' | 'error' | 'truncated' | 'none'
      maxResolution: 24 * 1000 * 1000,       // default 24 mega-pixels
      maxFrames: 1800,                       // default 1800
      maxTotalResolution: 200 * 1000 * 1000, // default 200 mega-pixels
      maxConcurrentProcesses: 20,            // default 20
      lossy: {
        maxDimension: 6000,                  // default 6000
        quality: 80                          // default 80
      },
      lossless: {
        maxDimension: 6000,                  // default 6000
      },
      // optional - convert images to another format at upload time
      convert: [
        {sourceFormat: 'jpeg', targetFormat: 'webp'},
        // WebP-specific encoding options (only valid when targetFormat is 'webp')
        {sourceFormat: 'png', targetFormat: 'webp', quality: 90},
        {sourceFormat: 'tif', targetFormat: 'webp', nearLossless: true},
        {sourceFormat: 'png', targetFormat: 'webp', lossless: true}
      ]
    }
  }
}
```

- **`failOn`** (`'warning' | 'error' | 'truncated' | 'none'`, default `'warning'`)
  Controls how strict the processing is about corrupt or non-conformant images when reading metadata. `'warning'` rejects images with any issue; `'none'` is the most permissive.

- **`maxResolution`** (number, default `24_000_000`)
  Maximum pixel count of a single frame (width × height). Uploads exceeding this are rejected. Default is 24 megapixels (e.g. 6000 × 4000 px).

- **`maxFrames`** (number, default `1800`)
  Maximum number of frames allowed for **animated images** (GIF and animated WebP). Uploads exceeding this limit are rejected.
  The default of 1800 frames corresponds to approximately 90 seconds at 20 fps, or 60 seconds at 30 fps.

- **`maxTotalResolution`** (number, default `200_000_000`) {{< added-in "release-2026-11" >}}
  Maximum pixel count across all frames of an animated image (width × height × frames). Uploads exceeding this are rejected. A still image counts as one frame. See [Image Processing Memory](#image-processing-memory) before raising it.

- **`maxConcurrentProcesses`** (number, default `20`)
  Maximum number of uploads processed in parallel, from reading the upload to writing the result to storage. The transformation within an upload also waits for a free image pipeline, see [Image Processing Memory](#image-processing-memory).

- **`lossy`** / **`lossless`**
  Output quality and dimension settings applied when images are transformed at upload time:
  - `maxDimension` — largest allowed side in pixels (default `6000`); images exceeding this are downscaled.
  - `quality` — compression quality for lossy formats such as JPEG (default `80`).

- **`convert`** (array, optional)  
  Automatically convert uploaded images from one format to another at upload time.  
  Each entry requires the following properties:
  - `sourceFormat` (string) - file extension of the source image. e.g. `'jpeg'`, `'png'`, `'tiff'`.
  - `targetFormat` (string) — file extension to convert to. e.g. `'webp'`, `'avif'`, `'png'`, `'jpeg'`, `'tiff'`, `'gif'`.

  When `targetFormat` is `'webp'`, three additional encoding options are available:
  - `quality` (number, 1–100) — lossy compression quality (default: `80`).
  - `nearLossless` (boolean) — near-lossless WebP compression.
  - `lossless` (boolean) — fully lossless WebP compression.

  Using `quality`, `nearLossless`, or `lossless` with any `targetFormat` other than `'webp'` throws a configuration error at startup.

  AVIF is encoded at a low effort setting, which takes a fraction of the time of the default for a slightly larger file. {{< added-in "release-2026-11" >}}

#### Image Processing Memory

This section describes the default processing with sharp. [Fast Image Processing](#fast-image-processing) limits its memory on its own: it uses at most half of the container's memory limit, and an image needs a few MB to about 60MB whatever its size, so the limits below do not change its memory use.

Image processing runs on the Node.js thread pool, which the server also uses for file and DNS operations. At most `UV_THREADPOOL_SIZE - 1` images are processed at once, so one thread always stays free for those operations. With the default thread pool of 4, that is 3 images. Further images wait for a free pipeline. Each image uses a single libvips thread. {{< added-in "release-2026-11" >}}

Which work this covers depends on `use2025Behavior`: with it, generating image variants for the editor and the [`serve-image`](/reference/public-api/media-library/#serve-image) endpoint, and without it, transforming uploads. Uploads with `use2025Behavior` are validated from their metadata and are never decoded.

How much memory an image needs depends on its format and the edit. These are approximate peaks with sharp:

| Image                                                                       | Peak memory                                |
| --------------------------------------------------------------------------- | ------------------------------------------ |
| Baseline JPEG: resize, crop, colour change or redaction                     | Under 50MB, at any size                    |
| Progressive JPEG, interlaced PNG, or a photo turned by its EXIF orientation | About 4 bytes per pixel                    |
| Rotation by an angle other than 90°                                         | About 8 bytes per pixel                    |
| AVIF                                                                        | About 15 bytes per pixel                   |
| Animated GIF or WebP                                                        | About 5 bytes per pixel, across all frames |

`maxResolution` limits the pixels of a still image, and `maxTotalResolution` those of an animation, so together they set the largest peak: about 360MB for a 24MP AVIF, and about 1GB for an animation at the default 200MP. With the defaults, 3 pipelines can need about 3GB.

The table below lists limits that fit the memory left for image processing, which is the container's memory limit minus the server's usual memory. "Safe" assumes that every pipeline processes the largest possible image at once. "One large image at a time" assumes that only one pipeline does, while the others process typical images of under 100MB.

| Memory for images | `UV_THREADPOOL_SIZE` | Safe `maxResolution` / `maxTotalResolution` | One large image at a time |
| ----------------- | -------------------- | ------------------------------------------- | ------------------------- |
| 1GB               | 2 (1 pipeline)       | 65MP / 200MP                                | 65MP / 200MP              |
| 1GB               | 4 (3 pipelines)      | 20MP / 65MP                                 | 50MP / 150MP              |
| 2GB               | 2 (1 pipeline)       | 130MP / 400MP                               | 130MP / 400MP             |
| 2GB               | 4 (3 pipelines)      | 40MP / 130MP                                | 120MP / 350MP             |
| 4GB               | 2 (1 pipeline)       | 260MP / 800MP                               | 260MP / 800MP             |
| 4GB               | 4 (3 pipelines)      | 85MP / 260MP                                | 250MP / 750MP             |

The `maxResolution` values allow for AVIF uploads. For JPEG, PNG and WebP alone, about twice as much fits.

{{< warning >}}
This memory is allocated outside the JavaScript heap. It does not appear in heap metrics and is not limited by `--max-old-space-size`. A container that exceeds its memory limit is killed without an error, and every request in flight is lost.
{{< /warning >}}

Set `UV_THREADPOOL_SIZE` as an environment variable of the container, for example in the deployment manifest, rather than from within the application. One more than the container's CPU limit processes one image per CPU, if the memory allows it. A lower value lowers the largest memory use, and variant requests wait for each other instead.

Processing a single image is limited to 3 minutes, a safeguard that images within the default limits do not reach. An upload that reaches it is rejected, and a variant request fails with status `503`. {{< added-in "release-2026-11" >}}

Requests for a variant that is already being generated wait for the same result instead of generating it again.

#### Temporary Directory

Image processing writes short-lived files to `resizingDirectory`, which defaults to the system temp directory (`os.tmpdir()`, usually `/tmp`).

```js
mediaLibrary: {
  images: {
    resizingDirectory: '/var/lib/livingdocs/images' // default os.tmpdir()
  }
}
```

The directory holds:

- **Image variants** (with `use2025Behavior`): the original is downloaded here, processed, and the result written here before it is uploaded to the variants storage. Redacting an image also writes an uncompressed copy of it here.
- **Uploads** (with `use2025Behavior`): GIF and WebP uploads larger than 1MB, and other images whose metadata is not within their first 1MB, are written here to read their metadata from disk. {{< added-in "release-2026-11" >}}
- **Uploads** (without `use2025Behavior`): every upload is written here, and so is its transformed result before it is uploaded to storage. {{< added-in "release-2026-11" >}}

{{< warning >}}
Point `resizingDirectory` at a disk-backed volume. In many containers `/tmp` is a `tmpfs` (RAM-backed) mount, where these files count against the container's memory limit.
{{< /warning >}}

Size the volume for the uploads in flight: `processing.maxConcurrentProcesses` uploads of `uploadRestrictions.maxFileSize` each, which is 20 × 15MB = 300MB with the defaults, or 2GB with a `maxFileSize` of `100mb`. Without `use2025Behavior`, allow twice that for the transformed results. Variants add up to two originals per image pipeline on top, with their results and the uncompressed copies of redacted images.

Files are removed as soon as the operation that created them ends. Only a process that is killed, for example when it runs out of memory, leaves files behind, and they are not removed on the next start. Use a directory that holds nothing else, and either an ephemeral volume that is discarded with the container or a periodic cleanup of old files.

#### Fast Image Processing

{{< added-in "release-2026-11" block >}}

{{< warning >}}
Fast image processing is experimental and only available by agreement with Livingdocs. Its behaviour and configuration may still change. For any other customer, the server does not start with `useFastProcessing` enabled.
{{< /warning >}}

`mediaLibrary.useFastProcessing` processes uploads and image variants with `@livingdocs/image` instead of sharp. It processes images row by row on native threads of its own, which takes a fraction of the memory sharp needs for large images, and it is not bound by the Node.js thread pool. sharp stays the default.

```js
mediaLibrary: {
  useFastProcessing: true // default false
}
```

- It admits images by their estimated peak memory, up to half of the container's memory limit, rather than by a fixed count. `UV_THREADPOOL_SIZE` does not limit it, and up to one image variant per CPU is processed at once.
- It is faster for every format and edit. Memory savings are largest for large, progressive or rotated images and for animations, and memory barely grows with image size, so a high `processing.maxResolution` costs far less memory than with sharp. A typical JPEG resize needs a few MB with either library.
- All `processing` options and limits apply as with sharp.
- Every upload larger than 1MB, and the original of every variant, is written to `resizingDirectory` while it is processed, see [Temporary Directory](#temporary-directory). Results are streamed directly to storage.
- On Linux x64 it needs a CPU with AVX2 support (x86-64-v3).
- Your npm token needs access to the private package `@livingdocs/image`. Without it, npm skips the package and the server does not start with `useFastProcessing` enabled. Ask your Customer Solutions contact to extend your npm token.

#### Filename Strategy

When uploading an asset into the media library, we choose one strategy to define the filename/path. See the pattern below:

- pattern: `<mediaLibrary.images.storage.prefix>/YYYY/MM/DD/uuid.file-extension`
- example: `/images/2021/05/04/7f6352fb-8bff-4560-98e6-304a0d0885b9.jpeg`

Even when the storage (e.g. Amazon S3) is public, the name of the path is difficult to guess.

##### Use Safe Characters in Keys

By default Livingdocs generates the key (a UUID-based path as shown above), so the filename is always safe. When using a `computeKey` function or importing media directly from an existing storage bucket, however, it is recommended to limit keys to the following safe character set:

- digits: `0-9`
- lowercase letters: `a-z`
- uppercase letters: `A-Z`
- hyphen: `-`
- underscore: `_`

This set is a subset of the [safe characters recommended by Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html#object-key-guidelines) for object keys, so paths stay valid across cloud storage providers without URL-encoding surprises.

The most important reason to stick to these characters is to avoid issues with Unicode normalization. Some characters (especially accented letters such as `é`) can be represented in different normalization forms — composed (NFC) and decomposed (NFD). Postgres and cloud storage providers (such as Amazon S3) may store and compare these forms differently, so a key that looks identical can fail to match between the database and the storage backend (e.g. `café.jpg` written as NFC but stored or listed as NFD won't be found). Restricting keys to the ASCII set above sidesteps this class of problem entirely.

#### Alternative Image Proxy Configuration (mediaLibrary.images.proxy)

Alternatively you can forward image upload to another service.
For more info about this see [Image Services]({{< ref "/guides/media-library/image-services.md" >}}).

```js
mediaLibrary: {
  images: {
    proxy: {
      url: 'https://foobar.com/images/upload'
    },
    uploadRestrictions: {
      maxFileSize: '15mb'
    }
  }
}
```

#### Setting up the Media Library Elastic Search Mapping

For now the very first step when setting up the server, you need to create a new index 'media-library' in Elastic Search.

The name of the Media index has to be configured:

```js
{
  search: {
    // Analogous to the `articleDocumentIndex` configuration
    mediaLibraryIndex: 'li-local-media-library'
  }
}
```

Then the media-library index must be created.

```js
livingdocs-server elasticsearch-index --handle li-media -y
```

To index the metadata the plugin must support `indexing` and on the metadata in the mediaType the index must be enabled.

#### Enable indexing on metadata plugin

To enable the indexing for the Media Library in a plugin you have to add the `indexing` config.

```js
  indexing: {
    enabled: true,
    behavior: [
      {
        // the type for the index
        type: 'text',
        // when there are more than behavior with the same type, a key is needed
        key: 'labels',
        // the return value of this function will be indexed
        // it is also possible to return an array
        // default is just return the value
        getValue: (val) => { if (val.labels) return val.labels.map(obj => obj.label) }
      },
      {
        // this will return the value of the metadata property and will index it as keyword
        type: 'keyword'
      },
    ]
  },
```

We support these types for indexing

- `text` will be available for text search
- `keyword` to filter by keyword
- `boolean` to filter by boolean
- `date` to filter by date range
- `integer` to index integer
- `float` to index float

#### Document Metadata Mapping in Elasticsearch

When you want to index your metadata image fields in Elasticsearch (e.g. for dashboard filters), you have to define the Elasticsearch metadata mapping, e.g.

```js
// the Elasticsearch metadata mapping file is defined in the environment config at 'search.metadata_mapping'
    "teaserImage": {
      "properties": {
        "crops": {
          "properties": {
            "height": {
              "type": "long"
            },
            "name": {
              "type": "keyword"
            },
            "url": {
              "type": "keyword"
            },
            "width": {
              "type": "double"
            },
            "x": {
              "type": "double"
            },
            "y": {
              "type": "long"
            },
            "ratio": {
              "type": "double"
            }
          }
        },
        "height": {
          "type": "long"
        },
        "imageService": {
          "type": "keyword"
        },
        "mimeType": {
          "type": "keyword"
        },
        "originalUrl": {
          "type": "keyword"
        },
        "url": {
          "type": "keyword"
        },
        "mediaId": {
          "type": "keyword"
        },
        "width": {
          "type": "long"
        }
      }
    }
```

#### Google Vision API

{{< removed-in "release-2026-07" block >}}

Livingdocs supports auto-tagging of images through the Google Vision API integration. In order to use this feature you need to open an account on GCP. Careful, use of this feature will incur costs with GCP. Refer to Google's pricing for more details. Livingdocs uses the label annotation and web detection features (can be configured).
The node vision API package has some good documentation on how to create an account: https://github.com/googleapis/nodejs-vision

If you are using configurable channels you can use the UI in "Project Setup - Integrations" to setup the Google Vision API integration.
If you want to do it manually, add the following configuration to the project's channel-config where you want to add the plugin:

```js
{
  handle: 'magazine',
  integrations: {
    googleVision: {
      enabled: true,
      credentials: {
        type: 'service_account',
        project_id: 'livingdocs-devel-1540279986584',
        private_key_id: 'd715e0a07dd75660cc63c55571d07f92fe20c35e',
        // eslint-disable-next-line
        private_key: `-----BEGIN PRIVATE KEY-----foo bar\n-----END PRIVATE KEY-----\n`,
        client_email: 'vision-api-dev@livingdocs-devel-1540279986584.iam.gserviceaccount.com',
        client_id: '116066780307201591107',
        auth_uri: 'https://accounts.google.com/o/oauth2/auth',
        token_uri: 'https://oauth2.googleapis.com/token',
        auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
        client_x509_cert_url: 'https://www.googleapis.com/robot/v1/metadata/x509/vision-api-dev%40livingdocs-devel-1540279986584.iam.gserviceaccount.com'
      },
      confidenceCliff: 0.7,
      language: {
        label: 'German',
        locale: 'de'
      },
      shouldDetectWeb: true
    }
  }
}
```

The `confidenceCliff` lets you specify a value (0..1) below which to drop results from the Vision API, e.g. only to take results with a confidence of 70% or higher. In fact we found 70% (0.7) to be a good default.
You can turn on detection of web entities separately. Refer to the Google Vision API documentation for details about both. Livingdocs shows labels in the UI under "Topics" and web entities under "Entities".
The credentials object is just the google service account json. We advise you to download the json from GCP and then entering the values here.
The language enables a separate call to Google Translate API to translate the labels received from an image analysis. You GCP Account needs to have Google Translate API activated for this to work (will also infer costs).

## Integrations

There is a general `integrations` configuration for small integrations that can be configured in the `channelConfig` through editor UI. They need to be enabled in the server config with the following config.

```js
{
  integrations: {
    comyan: {
      allowed: true
    },
    googleVision: {
      allowed: true
    },
    imatrics: {
      allowed: true,
      ensureExtraction: true
    },
    retresco: {
      allowed: true,
      ensureExtraction: true
    },
    kordiam: {
      allowed: true,
      registerHooks: true,
      forceLinkUsingKordiamApiRequest: false
    },
    woodwingAssets: {
      allowed: true
    },
    peiq: {
      allowed: true
    }
  }
}
```

## Notifications

```js
  notifications: {
    // Enables notification feature over specified channels: slack, email
    enabled: false,
    // Enables consumer jobs for the specified channels
    // To be modified in read-only server instances
    // Can also be modified removing `['worker']` role, which disables consumers
    enableConsumers: true,
    // Defines channels to use: slack, email
    channels: {
      email: {
        enabled: false,
        fromAddress: 'noreply@livingdocs.dev'
      },
      slack: {
        enabled: false
      }
    }
  },
```

## Webhooks

```js
webhooks: {
  // Enables webhooks feature
  enabled: true,
  // Enables webhook consumer hook
  // To be modified in read-only server instances
  // Can also be modified removing `['worker']` role, which disables consumers
  enableConsumers: true
}
```

#### HuGO

The HuGO integration has it's own top level config:

```js
hugo: {
  assetHost: 'https://hugoplus.dam.prd.sternwald.cloud' // (note: no final slash)
  assetPath: '/#detail/doc', // optional, default: '/#detail/doc' (note: no final slash)
  resource: {
    enabled: true,
    host: 'hugo-api.customer.com',
    customer: 'yourCustomerKey'
  },
  print: {
    enabled: true,
    host: 'hugo-api-pss.customer.com',
    xmlRoot: 'articleUpload'  // XML root element for print endpoints
  }
}
```

The `assetHost` is used to show a link to Hugo in the properties panel when a hugo image is used in a document.

`resource` is used for both image and article drag & drop to connect to hugo.

## Plugins

#### Metadata Plugins

Define where your metadata plugins are localized.

```js
// option 1: provide a folder, where all *.js files are loaded
metadataPlugins: path.resolve('./example-server/plugins/metadata')

// option 2: any requireable file can be referenced
//   If the require fails and the passed string points to a directory, we glob the whole directory for `*.js` files
//   Modules can point to other modules or schemas directly
//   Attention:
//     Relative paths are currently always resolved relative to the current working directory.
//     Therefore, either require a file, or use absolute paths if you want to load them in a module.
metadataPlugins: [
  'some-module',
  require('./another-local-module'),
  require.resolve('./plugins/li-text')
]

// ./another-local-module.js
module.exports = [
  {name: 'some-plugin', ...wholePluginDeclaration},
  require.resolve('./another-module')
]
```
