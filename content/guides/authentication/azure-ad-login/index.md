---
type: guides
title: Single Sign-On
description: Learn how to setup SSO with the example of AzureAD.
weight: 2
---

## SSO Example with Microsoft Entra ID

To use SSO with OpenID Connect we have a strategy `li-authentication-openid-connect` to use in the `auth.connections` config. With this strategy, you can use a SSO Service (Microsoft Entra ID, Google, Facebook, ...) which supports the OpenID Connect for authentication.

To enable Microsoft Entra ID SSO for Livingdocs, add the config below to the server config in `auth.connections`. It creates a setup for SSO with Microsoft Entra ID and shows the button for that on the login page. On the first Microsoft Entra ID login, the hook below replaces the password login of an existing user with the same email address. The user keeps their account and their articles, and logs in through Microsoft Entra ID from then on. A user who already has a Microsoft Entra ID login is not changed.

```js
const {nanoid} = require('nanoid')
const azureConfig = JSON.parse(process.env.auth_azure || '{}')

module.exports = {
  auth: {
    session: {
      idleTimeout: '20h',
      absoluteTimeout: '20h'
    },
    connections: {
      local: {
        label: 'Password',
        enabled: true,
        loginEnabled: true,
        strategy: 'li-authentication-local'
      },
      azure: {
        strategy: 'li-authentication-openid-connect',
        enabled: azureConfig.enabled || false,
        loginEnabled: true,
        autoRegistrationEnabled: false,
        connectionId: 'azure',
        // Microsoft Entra ID Issuer, replace the tenant with your tenant id
        // example for google: https://accounts.google.com/.well-known/openid-configuration
        issuer: 'https://login.microsoftonline.com/{tenant}/v2.0/.well-known/openid-configuration',
        config: {
          clientId: azureConfig.clientId,
          clientSecret: azureConfig.clientSecret,
          // Check `Configuring OpenID in Microsoft Entra ID` section for a guide
          scope: 'openid email profile',
          async extractClaims({tokenSet}) {
            const claims = tokenSet.claims()
            // assert group here
            await transferLocalIdentityToAzure(claims)
            return claims
          },
          // set the access to projects with specific groups
          // on the basis of the claims. This is used for new users
          // which are not registered locally
          // claims is a openid-connect standard claim, for available properties see:
          // https://openid.net/specs/openid-connect-core-1_0.html#StandardClaims
          async extractProjects({client, tokenSet, claims}) {
            // return a default
            return [
              {
                projectHandle: 'daily-planet',
                groupLabels: ['owners', 'editors']
              },
              {
                projectHandle: 'service',
                groupLabels: ['owners', 'editors']
              }
            ]
          }
        },
        ui: {
          label: 'Microsoft Login',
          icon: 'microsoft-azure'
        }
      }
    }
  }
}

let db
// Replace the password login of an existing user with a Microsoft Entra ID login
async function transferLocalIdentityToAzure(claims) {
  if (!db) db = require('../../app/server').db

  const [exists] = await db.sql`
    SELECT * FROM authentication_provider_identities
    WHERE connection_id = 'azure'
    AND identity_id = ${claims.sub}
  `
  // Return if the Microsoft Entra ID login already exists
  if (exists) return

  const [legacy] = await db.sql`
    SELECT * FROM authentication_provider_identities
    WHERE connection_id = 'local'
    AND identity_id = ${claims.email.toLowerCase()}
  `

  // Return if there is no password login with this email address
  if (!legacy) return

  const [linked] = await db.sql`
    SELECT * FROM authentication_provider_identities
    WHERE connection_id = 'azure'
    AND user_id = ${legacy.user_id}
  `

  // Return if the user already has a Microsoft Entra ID login
  if (linked) return

  // Add the Microsoft Entra ID login and remove the password login
  await db.begin(async (trx) => {
    await trx.sql`
      INSERT INTO authentication_provider_identities (
        id,
        connection_id,
        identity_id,
        identity_data,
        user_id
      )
      VALUES (
        ${nanoid(12)},
        'azure',
        ${claims.sub},
        ${{email: claims.email, name: claims.name}},
        ${legacy.user_id}
      )
    `

    await trx.sql`
      DELETE FROM authentication_provider_identities
      WHERE id = ${legacy.id}
    `
  })
}
```

## Configuring OpenID Connect in Microsoft Entra ID

To configure OpenID in Azure Active Directory, you have to go follow the steps depicted below.

1. Open the [Azure Portal](https://portal.azure.com/) and go to Azure Active Directory, via search bar or on the service list.
   {{< img src="0-goto-AAD.png" alt="Azure Active Directory in Azure Portal" >}}

2. On the left sidebar, click on `App registrations`. Then create a new registration with `+ New registration` button.
   {{< img src="1-create-registration.png" alt="App registration" >}}

3. Define a name for the application and choose the access depending on your requirements (default: `Single tenant`). In the redirect URI group, specify `Web` in platform drop down and your redirect URI should look like `https://<my-domain-name>/proxy/api/auth/azure/callback`. Finally, click `Register` to create the registration.
   {{< img src="2-app-callback-url.png" alt="Define callback URL" >}}

4. In the registration view left sidebar, go to `Authentication` menu. Enable `Access tokens (used for implicit flows)` and `ID tokens (used for implicit and hybrid flows)`, then save.
   {{< img src="3-enable-access-tokens.png" alt="Enable OpenID and Token" >}}

5. In the registration view left sidebar, go to `Certificates & secrets` menu. Add a client secret with `+ New client secret`, add a description to identify the secret and expiration date. Finally `Add` the client secret.
   {{< img src="4-add-client-secret.png" alt="Generate client secret" >}}

6. In the list of client secrets copy the newly created secret ID to use in Livingdocs Server configuration `clientSecret` parameter.
   {{< img src="5-copy-client-secret.png" alt="Copy client secret" >}}

7. Create roles in the `App roles` section to assign users/groups to the app. Click on `+ Create app role` button to create a new role. Define a name, value and description for the role. In `Allowed member types`, choose `Users/Groups` to assign users or groups to this role. Finally, click `Apply` to create the role.
   {{< img src="6-app-roles-app-registration.png" alt="Create app role in registered app" >}}

8. To add users or groups to the app registration go to `Configure your organization`.
   {{< img src="7-open-config-organization.png" alt="Open 'Configure your organization' in registered app" >}}

9. Go to `Users and groups` on the sidebar. You should see `+ Add user/group` to add the users that need access to the app.
   {{< img src="8-users-and-groups.png" alt="Add users and groups in enterprise application" >}}
