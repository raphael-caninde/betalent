import { CreateCourseMembersArea, CreateModules } from '@/components/organisms/App'

export default function MembersAreaCreateCourse () {
  return (
    <div className='content-container'>
      <CreateModules.Header />
      <CreateCourseMembersArea.Body />
    </div>
  )
}
