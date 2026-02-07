import {
  CreateMembersAreaResponse,
  InitialCreateMembersAreaBody,
} from "./members-area.schemas";
import { membersAreaInstance } from "./requester";

export const createMembersArea = (
  createMembersAtreaBody: InitialCreateMembersAreaBody
) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance<CreateMembersAreaResponse>({
    url: "/member-area",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: createMembersAtreaBody,
  });
};

export const getMembersAreaFromUser = () => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: "/member-area",
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const getMembersAreaById = (idMembersArea) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance<any>({
    url: `/member-area/${idMembersArea}`,
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const updateMembersArea = (idMembersArea, body) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/member-area/${idMembersArea}`,
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: body,
  });
};

export const getAllCourses = (idMembersArea) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/courses/${idMembersArea}`,
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const createCourse = (body) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: "/courses",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: body,
  });
};

export const updateCourse = (idMembersArea, body) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/courses/${idMembersArea}`,
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: body,
  });
};

export const getCourseById = (idCourse) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/courses/${idCourse}/modules`,
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const createModules = (body) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: "/modules",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: body,
  });
};

export const getAllModulesFromCourse = (idCourse) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/modules/${idCourse}`,
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const updateModules = (body) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/modules`,
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: body,
  });
};

export const createLessons = (body) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: "/lessons",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: body,
  });
};

export const editLessons = (body, idLesson) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/lessons/${idLesson}`,
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: body,
  });
};

export const getLessonByModuleId = (moduleId) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/lessons/module/${moduleId}`,
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const createUser = (body) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: "/member",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: body,
  });
};

export const getMembers = (idMembersArea, filters) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/member-area/${idMembersArea}/members`,
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    params: filters,
  });
};

export const getMembersHistory = (idMembersArea, idMember) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/member-area/${idMembersArea}/members/${idMember}`,
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const editMember = (idMember, body) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/member/${idMember}`,
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: body,
  });
};

export const editProducts = (body) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/courses/editProduct`,
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: body,
  });
};

export const getMembersCourses = (membersAreaId, memberId, filters) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/members/${membersAreaId}/${memberId}/courses`,
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    params: filters,
  });
};

export const subscribeMember = (courseId, body) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/courses/${courseId}/subscribeMember`,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: body,
  });
};

export const createLessonAttachments = (payload) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: '/lesson-attachments',
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    data: payload,
  });
};


export const getLessonAttachments = (lessonId) => {
  const token = sessionStorage.getItem("membersToken");
  return membersAreaInstance({
    url: `/lesson-attachments/lesson/${lessonId}`,
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};
