import { Button, Heading, Text } from "@react-email/components";

export function ResetPasswordEmail({ url }: { url: string }) {
  return (
    <div>
      <Heading>Reset your password</Heading>
      <Text>Click below to reset.</Text>
      <Button href={url}>Reset</Button>
    </div>
  );
}
