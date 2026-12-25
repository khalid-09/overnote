import { Match, Show, Switch } from "solid-js";
import { createSession } from "../lib/create-session";
import AccountCard from "./account-card";
import EntryButton from "./entry-button";
import LoginForm from "./login-form";
import OvernoteToolbar from "./overnote-toolbar";
import SetupForm from "./setup-form";
import { Button } from "./ui/button";

/** The toolbar for people who are logged in, or a card to get there. */
function OvernoteWidget() {
  const {
    author,
    screen,
    entry,
    welcome,
    endWelcome,
    open,
    logIn,
    setUp,
    logOut,
    close,
    showLogin,
  } = createSession();

  return (
    <Show
      when={author()}
      fallback={
        <Switch
          fallback={
            <Show when={entry()}>
              {(current) => <EntryButton entry={current()} onOpen={open} />}
            </Show>
          }
        >
          <Match when={screen() === "setup"}>
            <AccountCard
              title="Set up Overnote"
              description="Create the first account. It can invite everyone else."
              onClose={close}
            >
              <SetupForm onSubmit={setUp} />
            </AccountCard>
          </Match>
          <Match when={screen() === "created"}>
            <AccountCard
              title="Your account is ready"
              description="Log in to start commenting."
              onClose={close}
            >
              <LoginForm onSubmit={logIn} />
            </AccountCard>
          </Match>
          <Match when={screen() === "login"}>
            <AccountCard title="Log in to Overnote" onClose={close}>
              <LoginForm onSubmit={logIn} />
            </AccountCard>
          </Match>
          <Match when={screen() === "dead-link"}>
            <AccountCard
              title="This link doesn't work anymore"
              description="It was used, turned off or has expired. Ask the person who sent it for a new one."
              onClose={close}
            >
              <div class="flex justify-end">
                <Button variant="outline" onClick={showLogin}>
                  Log In
                </Button>
              </div>
            </AccountCard>
          </Match>
        </Switch>
      }
    >
      {(current) => (
        <OvernoteToolbar
          author={current()}
          welcome={welcome()}
          onWelcomeEnd={endWelcome}
          onLogOut={logOut}
        />
      )}
    </Show>
  );
}

export default OvernoteWidget;
