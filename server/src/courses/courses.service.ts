// 이 장소를 포함한 코스 (장소↔코스 양방향 연결, FR-CRS-08)
  async findByPlace(placeId: string): Promise<Course[]> {
    const rows = await this.coursePlaceRepo.find({
      where: { placeId },
      relations: ['course', 'course.author'],
    });
    const seen = new Set<string>();
    const courses: Course[] = [];
    for (const r of rows) {
      const c = r.course;
      if (c && c.visibility === Visibility.PUBLIC && !seen.has(c.id)) {
        seen.add(c.id);
        courses.push(c);
      }
    }
    return courses;
  }