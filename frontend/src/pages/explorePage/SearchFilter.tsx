import React, { Dispatch, SetStateAction, useCallback, useEffect } from 'react';
import { X } from 'react-feather';
import { useTheme } from 'styled-components';

import DropdownList from 'components/input/DropdownList';
import MultiSelectButton from 'components/input/MultiSelectButton';
import RadioButton from 'components/input/RadioButton';
import { Button } from 'components/ui/button';
import { FilterChip } from 'components/ui/filter-chip';
import { SearchFilterState, SearchFilterStateKey } from 'types/Common';
import {
  formatCourseCode,
  getCurrentTermCode,
  getNextTermCode,
  termCodeToDate,
} from 'utils/Misc';

import {
  BoldText,
  CourseFilterDropdown,
  HeaderButtonWrapper,
  RadioButtonWrapper,
  SearchFilterHeader,
  SearchFilterSection,
  SearchFilterText,
  SearchFilterWrapper,
} from './styles/SearchFilter';
import RatingsSlider from './RatingSlider';

const courseNumberOptions = [1, 2, 3, 4]
  .map((num) => (
    <span key={num}>
      <BoldText>{num}</BoldText>XX
    </span>
  ))
  .concat(
    <span>
      <BoldText>5</BoldText>XX+
    </span>,
  );

const currentTermString = termCodeToDate(getCurrentTermCode());
const nextTermString = termCodeToDate(getNextTermCode());

type SearchFilterProps = {
  subjectOptions: string[];
  profCourses: string[];
  filterState: SearchFilterState;
  setFilterState: Dispatch<SetStateAction<SearchFilterState>>;
  resetFilters: () => void;
  courseSearch: boolean;
};

const SearchFilter = ({
  subjectOptions,
  profCourses,
  filterState,
  setFilterState,
  resetFilters,
  courseSearch,
}: SearchFilterProps) => {
  const theme = useTheme();

  const {
    subjects,
    courseCodes,
    currentTerm,
    nextTerm,
    courseTaught,
    numCourseRatings,
    numProfRatings,
    hasRoomAvailable,
  } = filterState;

  const setFilterKeyVal = useCallback(
    <K extends SearchFilterStateKey>(key: K, val: SearchFilterState[K]) => {
      setFilterState((prev) => {
        return { ...prev, [key]: val };
      });
    },
    [setFilterState],
  );

  const availableSubjects = subjectOptions.filter((s) => !subjects.includes(s));
  const addSubject = (index: number) =>
    setFilterKeyVal('subjects', [...subjects, availableSubjects[index]]);
  const removeSubject = (subject: string) =>
    setFilterKeyVal(
      'subjects',
      subjects.filter((s) => s !== subject),
    );

  useEffect(() => {
    if (!currentTerm && !nextTerm) {
      setFilterKeyVal('hasRoomAvailable', false);
    }
  }, [currentTerm, nextTerm, setFilterKeyVal]);

  return (
    <SearchFilterWrapper>
      <HeaderButtonWrapper>
        <SearchFilterHeader>Filter your results</SearchFilterHeader>
      </HeaderButtonWrapper>
      {courseSearch ? (
        <>
          <div className="mb-lg">
            <SearchFilterText className="flex items-center">
              <span className="grow">Subjects</span>
              {availableSubjects.length > 0 && (
                <DropdownList
                  ariaLabel="Add subject"
                  color={theme.primary}
                  options={availableSubjects}
                  placeholder="Add"
                  searchable
                  selectedIndex={-1}
                  onChange={addSubject}
                />
              )}
            </SearchFilterText>
            <div className="flex flex-wrap gap-sm">
              {subjects.map((subject) => (
                <FilterChip
                  key={subject}
                  aria-label={`Remove ${subject}`}
                  selected
                  onClick={() => removeSubject(subject)}
                >
                  {subject}
                  <X aria-hidden="true" size={14} className="ml-xs" />
                </FilterChip>
              ))}
            </div>
          </div>
          <SearchFilterSection>
            <SearchFilterText>Course level</SearchFilterText>
            <MultiSelectButton
              options={courseNumberOptions}
              selected={courseCodes}
              onClick={(idx) => {
                setFilterKeyVal('courseCodes', [
                  ...courseCodes.slice(0, idx),
                  !courseCodes[idx],
                  ...courseCodes.slice(idx + 1),
                ]);
              }}
            />
          </SearchFilterSection>
          <SearchFilterSection>
            <RatingsSlider
              currentIndex={numCourseRatings}
              setSlider={(val) => setFilterKeyVal('numCourseRatings', val)}
            />
          </SearchFilterSection>
          <SearchFilterSection>
            <SearchFilterText>Offered in</SearchFilterText>
            <RadioButtonWrapper>
              <RadioButton
                color={theme.primary}
                selected={currentTerm}
                options={[`This term (${currentTermString})`]}
                margin="8px 16px 0 0"
                onClick={() => {
                  setFilterKeyVal('currentTerm', !filterState.currentTerm);
                }}
                toggle
              />
              <RadioButton
                color={theme.primary}
                selected={nextTerm}
                options={[`Next term (${nextTermString})`]}
                margin="8px 0 0 0"
                onClick={() => {
                  setFilterKeyVal('nextTerm', !filterState.nextTerm);
                }}
                toggle
              />
            </RadioButtonWrapper>
          </SearchFilterSection>
          <SearchFilterSection style={{ marginTop: '24px' }}>
            <SearchFilterText>Requirements</SearchFilterText>
            {(filterState.currentTerm || filterState.nextTerm) && (
              <>
                <RadioButtonWrapper style={{ marginTop: '8px' }}>
                  <RadioButton
                    color={theme.primary}
                    selected={filterState.hasOnlineSection}
                    options={['Online courses']}
                    margin="8px 16px 0 0"
                    onClick={() =>
                      setFilterKeyVal(
                        'hasOnlineSection',
                        !filterState.hasOnlineSection,
                      )
                    }
                    toggle
                  />
                </RadioButtonWrapper>

                <RadioButtonWrapper style={{ marginTop: '8px' }}>
                  <RadioButton
                    color={theme.primary}
                    selected={hasRoomAvailable}
                    options={['Seats available']}
                    margin="8px 0 0 0"
                    onClick={() =>
                      setFilterKeyVal(
                        'hasRoomAvailable',
                        !filterState.hasRoomAvailable,
                      )
                    }
                    toggle
                  />
                </RadioButtonWrapper>
              </>
            )}
          </SearchFilterSection>
        </>
      ) : (
        <>
          <SearchFilterSection>
            <RatingsSlider
              currentIndex={numProfRatings}
              setSlider={(val) => setFilterKeyVal('numProfRatings', val)}
            />
          </SearchFilterSection>
          <SearchFilterSection>
            <SearchFilterText>
              Show professors that
              <br />
              teach:
              <CourseFilterDropdown>
                <DropdownList
                  selectedIndex={courseTaught}
                  options={profCourses.map((code) =>
                    code === 'all courses' ? code : formatCourseCode(code),
                  )}
                  color={theme.courses}
                  onChange={(idx) => setFilterKeyVal('courseTaught', idx)}
                  searchable
                />
              </CourseFilterDropdown>
            </SearchFilterText>
          </SearchFilterSection>
        </>
      )}
      <Button
        className="mt-xl"
        onClick={resetFilters}
        onMouseDown={(e) => e.preventDefault()}
        variant="filter"
      >
        <X size={16} />
        Clear Filter
      </Button>
    </SearchFilterWrapper>
  );
};

export default SearchFilter;
