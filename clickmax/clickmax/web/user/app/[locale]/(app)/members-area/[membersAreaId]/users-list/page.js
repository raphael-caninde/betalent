import { UsersList, ListCoursesMembersArea } from '@/components/organisms/App'

export default function UsersListMembersArea () {
  return (
    <div className='content-container'>
      <ListCoursesMembersArea.Header />
      <UsersList.Body />
    </div>
  )
}
