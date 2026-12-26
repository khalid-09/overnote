import { Match, Show, Switch } from "solid-js";
import { isReviewer } from "../lib/author";
import { createSession } from "../lib/create-session";
import AccountCard from "./account-card";
import AccountForm from "./account-form";
import EntryButton from "./entry-button";
import LoginForm from "./login-form";
import NewPasswordForm from "./new-password-form";
import OvernoteToolbar from "./overnote-toolbar";
import { Button } from "./ui/button";

function OvernoteWidget() {
  const {
    author,
    screen,
    entry,
    invite,
    resetEmail,
    welcome,
    endWelcome,
    open,
    logIn,
    setUp,
    join,
    resetPassword,
    logOut,
    close,
    showLogin,
  } = createSession();

  const isOnTeam = () => {
    const current = author();
    return current !== undefined && !isReviewer(current);
  };

  return (
    <Show
      // A card comes first: a reviewer can be invited to the team.
      when={screen() ? undefined : author()}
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
              <AccountForm action="Create Account" onSubmit={setUp} />
            </AccountCard>
          </Match>
          <Match when={screen() === "join" && invite()}>
            {(current) => (
              <AccountCard
                title="Join Overnote"
                description={`${current().invitedBy} invited you as ${current().role === "admin" ? "an admin" : "a member"}.`}
                onClose={close}
              >
                <AccountForm
                  name={current().name}
                  action="Join"
                  onSubmit={join}
                />
              </AccountCard>
            )}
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
          <Match when={screen() === "reset" && resetEmail()}>
            {(email) => (
              <AccountCard
                title="Choose a new password"
                description={`For ${email()}. You'll be logged out everywhere else.`}
                onClose={close}
              >
                <NewPasswordForm email={email()} onSubmit={resetPassword} />
              </AccountCard>
            )}
          </Match>
          <Match when={screen() === "password-changed"}>
            <AccountCard
              title="Your password is changed"
              description="Log in with the new one to keep commenting."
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
              <Show when={!isOnTeam()}>
                <div class="flex justify-end">
                  <Button variant="outline" onClick={showLogin}>
                    Log In
                  </Button>
                </div>
              </Show>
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
