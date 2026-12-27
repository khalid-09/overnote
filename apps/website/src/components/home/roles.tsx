import { CheckIcon, MinusIcon } from "lucide-react";

const ROLES = ["Admin", "Member", "Client"];

const RIGHTS = [
  { action: "Comment and reply", access: [true, true, true] },
  { action: "Resolve comments", access: ["Anyone’s", "Anyone’s", "Their own"] },
  { action: "Delete comments", access: ["Anyone’s", "Their own", "Their own"] },
  { action: "Invite people", access: [true, false, false] },
  { action: "Gets in with", access: ["Password", "Password", "A link"] },
];

const showAccess = (access: string | boolean) => {
  if (typeof access === "string") return access;
  const Icon = access ? CheckIcon : MinusIcon;
  return (
    <>
      <Icon
        aria-hidden="true"
        className={access ? "size-4 text-ring" : "size-4 opacity-50"}
      />
      <span className="sr-only">{access ? "Yes" : "No"}</span>
    </>
  );
};

function Roles() {
  return (
    <section
      aria-labelledby="roles-title"
      className="line-bleed grid grid-cols-1 lg:grid-cols-[1fr_2fr]"
    >
      <h2
        id="roles-title"
        className="px-5 py-12 text-[28px]/8.5 font-medium tracking-[-0.03em] md:px-8 md:py-10 md:text-[32px]/9.5"
      >
        Everyone has a place.{" "}
        <span className="text-muted-foreground">
          Your team logs in. Clients just open a link.
        </span>
      </h2>
      <table className="w-full table-fixed text-left text-[13px]/5 max-lg:border-t sm:text-[15px]/6 lg:border-l">
        <caption className="sr-only">What each person can do</caption>
        <thead>
          <tr className="border-b">
            <td className="w-[34%]" />
            {ROLES.map((role) => (
              <th
                key={role}
                scope="col"
                className="py-4 pr-2 font-medium md:py-5"
              >
                {role}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {RIGHTS.map(({ action, access }) => (
            <tr key={action} className="not-last:border-b">
              <th
                scope="row"
                className="py-4 pr-2 pl-5 font-medium md:py-5 md:pl-8"
              >
                {action}
              </th>
              {ROLES.map((role, index) => (
                <td key={role} className="py-4 pr-2 text-muted-foreground">
                  {showAccess(access[index] ?? false)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default Roles;
