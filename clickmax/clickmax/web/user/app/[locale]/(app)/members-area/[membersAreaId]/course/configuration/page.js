import { CourseConfiguration, ListCoursesMembersArea } from '@/components/organisms/App'

export default function MembersAreaCreateCourse () {
  return (
    <div className='content-container'>
      <ListCoursesMembersArea.Header />
      <CourseConfiguration.Body />
    </div>
  )
}
