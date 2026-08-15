const API_BASE_URL = "https://alrahman87.softvencealpha.com/api";

type ApiEnvelope<T> = {
  status: number;
  success: boolean;
  message: string;
  data: T;
};

type ApiErrorBody = {
  message?: string;
  detail?: string;
  error?: string;
};

export type AboutStatistic = {
  id: number;
  title: string;
  value: string;
  order: number;
};

export type AboutTeamMember = {
  id: number;
  name: string;
  role: string;
  image: string;
  order: number;
};

export type AboutWhyChooseUs = {
  id: number;
  title: string;
  description: string;
  icon_class: string;
};

export type AboutMissionVision = {
  id: number;
  title: string;
  description: string;
  image: string;
  section_type: "mission" | "vision" | string;
};

export type AboutUsResponse = {
  statistics: AboutStatistic[];
  team_members: AboutTeamMember[];
  why_choose_us: AboutWhyChooseUs[];
  mission_vision: AboutMissionVision[];
};

export class AboutApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "AboutApiError";
    this.status = status;
  }
}

const parseJson = async <T>(response: Response): Promise<T | null> => {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
};

const extractErrorMessage = (body: ApiErrorBody | null) =>
  body?.message ??
  body?.detail ??
  body?.error ??
  "Unable to load about page content.";

export const getAboutUs = async () => {
  const response = await fetch(`${API_BASE_URL}/about-us/`);
  const body = await parseJson<(ApiEnvelope<AboutUsResponse> | AboutUsResponse) & ApiErrorBody>(
    response
  );

  if (!response.ok || !body) {
    throw new AboutApiError(extractErrorMessage(body), response.status);
  }

  if ("data" in body && body.data) {
    return body.data;
  }

  return body as AboutUsResponse;
};
