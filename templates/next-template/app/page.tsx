export default function Home() {
  return (
    <main>
      <h1>Hello from newt/ui</h1>
      <newt-card>
        <span slot="title">Elements are ready</span>
        <span slot="description">
          Write the tags; the tokens in globals.css style them.
        </span>
        <p>
          <newt-button>Create channel</newt-button>{" "}
          <newt-button variant="secondary">Cancel</newt-button>
        </p>
      </newt-card>
      <p>
        <newt-badge tone="success" dot>
          Online
        </newt-badge>{" "}
        <newt-badge tone="brand">Brand</newt-badge>
      </p>
      <small>
        newt/ui is an independent project and is not affiliated with Discord
        Inc.
      </small>
    </main>
  )
}
