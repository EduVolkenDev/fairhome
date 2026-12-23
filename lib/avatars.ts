import { decodeCustomAvatar } from './custom-avatar'

export const avatars = [
  {"id": "everyday-01", "src": "/assets/avatars/everyday-01.webp", "label": "Camiseta grafite e jeans"},
  {"id": "everyday-02", "src": "/assets/avatars/everyday-02.webp", "label": "Moletom escuro e barba curta"},
  {"id": "everyday-03", "src": "/assets/avatars/everyday-03.webp", "label": "Camiseta clara e óculos retangulares"},
  {"id": "everyday-04", "src": "/assets/avatars/everyday-04.webp", "label": "Cabelo cacheado e camiseta verde"},
  {"id": "everyday-05", "src": "/assets/avatars/everyday-05.webp", "label": "Cabelo comprido e suéter bege"},
  {"id": "everyday-06", "src": "/assets/avatars/everyday-06.webp", "label": "Coque e camiseta marfim"},
  {"id": "everyday-07", "src": "/assets/avatars/everyday-07.webp", "label": "Jaqueta azul e óculos redondos"},
  {"id": "everyday-08", "src": "/assets/avatars/everyday-08.webp", "label": "Cabelo loiro e camiseta azul"},
  {
    "id": "avatar-1",
    "src": "/assets/avatars/avatar-1.webp"
  },
  {
    "id": "avatar-10",
    "src": "/assets/avatars/avatar-10.webp"
  },
  {
    "id": "avatar-11",
    "src": "/assets/avatars/avatar-11.webp"
  },
  {
    "id": "avatar-12",
    "src": "/assets/avatars/avatar-12.webp"
  },
  {
    "id": "avatar-13",
    "src": "/assets/avatars/avatar-13.webp"
  },
  {
    "id": "avatar-14",
    "src": "/assets/avatars/avatar-14.webp"
  },
  {
    "id": "avatar-15",
    "src": "/assets/avatars/avatar-15.webp"
  },
  {
    "id": "avatar-16",
    "src": "/assets/avatars/avatar-16.webp"
  },
  {
    "id": "avatar-17",
    "src": "/assets/avatars/avatar-17.webp"
  },
  {
    "id": "avatar-18",
    "src": "/assets/avatars/avatar-18.webp"
  },
  {
    "id": "avatar-19",
    "src": "/assets/avatars/avatar-19.webp"
  },
  {
    "id": "avatar-2",
    "src": "/assets/avatars/avatar-2.webp"
  },
  {
    "id": "avatar-20",
    "src": "/assets/avatars/avatar-20.webp"
  },
  {
    "id": "avatar-21",
    "src": "/assets/avatars/avatar-21.webp"
  },
  {
    "id": "avatar-22",
    "src": "/assets/avatars/avatar-22.webp"
  },
  {
    "id": "avatar-23",
    "src": "/assets/avatars/avatar-23.webp"
  },
  {
    "id": "avatar-24",
    "src": "/assets/avatars/avatar-24.webp"
  },
  {
    "id": "avatar-25",
    "src": "/assets/avatars/avatar-25.webp"
  },
  {
    "id": "avatar-26",
    "src": "/assets/avatars/avatar-26.webp"
  },
  {
    "id": "avatar-27",
    "src": "/assets/avatars/avatar-27.webp"
  },
  {
    "id": "avatar-28",
    "src": "/assets/avatars/avatar-28.webp"
  },
  {
    "id": "avatar-29",
    "src": "/assets/avatars/avatar-29.webp"
  },
  {
    "id": "avatar-3",
    "src": "/assets/avatars/avatar-3.webp"
  },
  {
    "id": "avatar-30",
    "src": "/assets/avatars/avatar-30.webp"
  },
  {
    "id": "avatar-31",
    "src": "/assets/avatars/avatar-31.webp"
  },
  {
    "id": "avatar-32",
    "src": "/assets/avatars/avatar-32.webp"
  },
  {
    "id": "avatar-33",
    "src": "/assets/avatars/avatar-33.webp"
  },
  {
    "id": "avatar-34",
    "src": "/assets/avatars/avatar-34.webp"
  },
  {
    "id": "avatar-35",
    "src": "/assets/avatars/avatar-35.webp"
  },
  {
    "id": "avatar-36",
    "src": "/assets/avatars/avatar-36.webp"
  },
  {
    "id": "avatar-37",
    "src": "/assets/avatars/avatar-37.webp"
  },
  {
    "id": "avatar-4",
    "src": "/assets/avatars/avatar-4.webp"
  },
  {
    "id": "avatar-5",
    "src": "/assets/avatars/avatar-5.webp"
  },
  {
    "id": "avatar-6",
    "src": "/assets/avatars/avatar-6.webp"
  },
  {
    "id": "avatar-7",
    "src": "/assets/avatars/avatar-7.webp"
  },
  {
    "id": "avatar-8",
    "src": "/assets/avatars/avatar-8.webp"
  },
  {
    "id": "avatar-9",
    "src": "/assets/avatars/avatar-9.webp"
  }
] as const

export function avatarSource(id?: string) {
  return avatars.find(avatar => avatar.id === id)?.src ?? decodeCustomAvatar(id)?.preview
}
