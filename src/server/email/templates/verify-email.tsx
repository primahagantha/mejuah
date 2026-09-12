import { Button, Heading, Text } from "@react-email/components";

export function VerifyEmailEmail({ url }: { url: string }) {
  return (
    <div>
      <Heading>Verify your email</Heading>
      <Text>Click below to verify.</Text>
      <Button href={url}>Verify</Button>
    </div>
  );
}
