import { apiClient } from "@/api/axios";
import { API } from "@/api/api";
import { ApiResponse } from "@/types/api";
import { downloadBlobFromResponse } from "@/utils/fileDownload";
import {
  CreateInterviewQuestionRequest,
  UpdateInterviewQuestionRequest,
  InterviewQuestionResponse,
} from "@/types/interview-question";

export const interviewQuestionService = {
  createInterviewQuestion: async (
    questionSetId: string,
    data: CreateInterviewQuestionRequest
  ) => {
    const response = await apiClient.post<ApiResponse<InterviewQuestionResponse>>(
      `${API.CREATE_INTERVIEW_QUESTION}/${questionSetId}`,
      data
    );
    return response.data;
  },

  getInterviewQuestionsByQuestionSetId: async (questionSetId: string) => {
    const response = await apiClient.get<ApiResponse<InterviewQuestionResponse[]>>(
      `${API.GET_INTERVIEW_QUESTIONS}/${questionSetId}`
    );
    return response.data;
  },

  getInterviewQuestionsByQuestionSetSlug: async (questionSetSlug: string) => {
    const response = await apiClient.get<ApiResponse<InterviewQuestionResponse[]>>(
      `${API.GET_INTERVIEW_QUESTIONS_BY_SLUG}/${questionSetSlug}`
    );
    return response.data;
  },

  getInterviewQuestionForAdmin: async (questionId: string) => {
    const response = await apiClient.get<ApiResponse<InterviewQuestionResponse>>(
      `${API.GET_INTERVIEW_QUESTION_FOR_ADMIN}/${questionId}`
    );
    return response.data;
  },

  updateInterviewQuestion: async (
    questionId: string,
    data: UpdateInterviewQuestionRequest
  ) => {
    const response = await apiClient.put<ApiResponse<InterviewQuestionResponse>>(
      `${API.UPDATE_INTERVIEW_QUESTION}/${questionId}`,
      data
    );
    return response.data;
  },

  deleteInterviewQuestion: async (questionId: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(
      `${API.DELETE_INTERVIEW_QUESTION}/${questionId}`
    );
    return response.data;
  },

  exportJson: async (params?: { topicId?: string; questionSetId?: string }) => {
    const response = await apiClient.get<Blob>(API.EXPORT_INTERVIEW_QUESTIONS, {
      params: {
        topicId: params?.topicId || undefined,
        questionSetId: params?.questionSetId || undefined,
      },
      responseType: "blob",
    });
    downloadBlobFromResponse(response, "interview_questions.json");
  },
};
