const VARIABLE_PATTERN = /{{\s*([A-Z_]+)\s*}}/g;

export type TemplateVariables = {
  IP_ADDRESS: string;
  CIDR: string;
  SUBNET_MASK: string;
  GATEWAY: string;
  HOSTNAME: string;
  USER_NAME: string;
  DATE: string;
};

export function renderTemplate(content: string, variables: TemplateVariables) {
  return content.replace(VARIABLE_PATTERN, (_, key: keyof TemplateVariables) => {
    return variables[key] ?? "";
  });
}
